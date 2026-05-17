import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { getSessionWithSets } from '../db/queries';
import { displayWeight } from '../utils/units';

export default function WorkoutSummaryScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { sessionId } = route.params;

  const [session, setSession] = useState(null);
  const [exerciseGroups, setExerciseGroups] = useState([]);

  useEffect(() => {
    loadSession();
  }, [sessionId]);

  async function loadSession() {
    const data = await getSessionWithSets(sessionId);
    setSession(data);

    // Group sets by exercise
    const groups = {};
    for (const set of data.sets || []) {
      if (!groups[set.exercise_id]) {
        groups[set.exercise_id] = {
          name: set.exercise_name,
          muscle: set.primary_muscle,
          sets: [],
        };
      }
      groups[set.exercise_id].sets.push(set);
    }
    setExerciseGroups(Object.values(groups));
  }

  function formatDuration(secs) {
    const m = Math.floor(secs / 60);
    const h = Math.floor(m / 60);
    return h > 0 ? `${h}h ${m % 60}m` : `${m}m`;
  }

  if (!session) return null;

  const totalSets = exerciseGroups.reduce((sum, g) => sum + g.sets.length, 0);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Workout Complete</Text>
        <TouchableOpacity onPress={() => navigation.popToTop()}>
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {session.duration_secs ? formatDuration(session.duration_secs) : '—'}
            </Text>
            <Text style={styles.statLabel}>Duration</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {session.total_volume_kg
                ? `${(session.total_volume_kg / 1000).toFixed(1)}t`
                : '—'}
            </Text>
            <Text style={styles.statLabel}>Volume</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalSets}</Text>
            <Text style={styles.statLabel}>Sets</Text>
          </View>
        </View>

        {/* Exercise breakdown */}
        {exerciseGroups.map((group, i) => (
          <View key={i} style={styles.exCard}>
            <Text style={styles.exName}>{group.name}</Text>
            <Text style={styles.exMuscle}>{group.muscle}</Text>
            {group.sets.map((set, j) => (
              <View key={j} style={styles.setRow}>
                <Text style={styles.setNum}>Set {set.set_number}</Text>
                <Text style={styles.setData}>
                  {displayWeight(set.weight_kg)} × {set.reps} reps
                </Text>
              </View>
            ))}
          </View>
        ))}

        <TouchableOpacity
          style={styles.doneBtn}
          onPress={() => navigation.popToTop()}
        >
          <Text style={styles.doneBtnText}>Done</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { color: colors.textPrimary, fontSize: 20, fontWeight: '700' },
  scroll: { padding: 20, paddingBottom: 40 },

  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  statValue: { color: colors.textPrimary, fontSize: 22, fontWeight: '700' },
  statLabel: { color: colors.textSecondary, fontSize: 12, marginTop: 4, fontWeight: '500' },

  exCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  exName: { color: colors.textPrimary, fontSize: 16, fontWeight: '700', marginBottom: 2 },
  exMuscle: { color: colors.textSecondary, fontSize: 13, marginBottom: 10 },
  setRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  setNum: { color: colors.textSecondary, fontSize: 14 },
  setData: { color: colors.textPrimary, fontSize: 14, fontWeight: '500' },

  doneBtn: {
    backgroundColor: colors.accent,
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  doneBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
