import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useWorkoutHistory, useActiveProgram } from '@/hooks/useWorkoutStore';
import { PROGRAM_MAP } from '@/constants/programs';
import { EXERCISE_MAP } from '@/constants/exercises';
import { WorkoutLog } from '@/types';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;
}

function totalVolume(log: WorkoutLog) {
  return log.exercises.reduce(
    (acc, ex) => acc + ex.sets.reduce((s, set) => s + set.weight * set.reps, 0),
    0,
  );
}

function weeklyStats(history: WorkoutLog[]) {
  const now = Date.now();
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
  const thisWeek = history.filter((w) => new Date(w.date).getTime() >= weekAgo);
  const volume = thisWeek.reduce((acc, w) => acc + totalVolume(w), 0);
  return { count: thisWeek.length, volume: Math.round(volume) };
}

export default function HomeScreen() {
  const { history } = useWorkoutHistory();
  const { activeProgram } = useActiveProgram();

  const today = new Date();
  const dayName = FULL_DAY_NAMES[today.getDay()];
  const dateStr = today.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

  const program = activeProgram ? PROGRAM_MAP[activeProgram.programId] : null;
  const todayWorkout = program
    ? program.schedule[activeProgram!.currentDayIndex % program.schedule.length]
    : null;

  const stats = useMemo(() => weeklyStats(history), [history]);
  const recent = history.slice(0, 3);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting()}</Text>
            <Text style={styles.date}>
              {dayName}, {dateStr}
            </Text>
          </View>
          <View style={styles.logoMark}>
            <Text style={styles.logoText}>⚒</Text>
          </View>
        </View>

        {/* Today's Workout */}
        <Text style={styles.sectionTitle}>Today</Text>
        {todayWorkout ? (
          <Card style={styles.todayCard}>
            <View style={styles.todayHeader}>
              <View>
                <Text style={styles.todayProgramName}>{program?.name}</Text>
                <Text style={styles.todayWorkoutName}>{todayWorkout.name}</Text>
              </View>
              <View style={styles.dayBadge}>
                <Text style={styles.dayBadgeText}>
                  Day {(activeProgram!.currentDayIndex % program!.schedule.length) + 1}
                </Text>
              </View>
            </View>

            <View style={styles.exercisePreview}>
              {todayWorkout.exercises.slice(0, 3).map((pe) => {
                const ex = EXERCISE_MAP[pe.exerciseId];
                return (
                  <Text key={pe.exerciseId} style={styles.exerciseItem}>
                    · {ex?.name ?? pe.exerciseId}
                    {'  '}
                    <Text style={styles.exerciseSets}>{pe.sets}×{pe.reps}</Text>
                  </Text>
                );
              })}
              {todayWorkout.exercises.length > 3 && (
                <Text style={styles.exerciseMore}>
                  +{todayWorkout.exercises.length - 3} more
                </Text>
              )}
            </View>

            <Button
              label="Start Workout"
              onPress={() =>
                router.push({
                  pathname: '/workout/session',
                  params: { dayId: todayWorkout.id },
                })
              }
              style={styles.startBtn}
            />
          </Card>
        ) : (
          <Card style={styles.noWorkoutCard}>
            <Ionicons name="barbell-outline" size={32} color={Colors.textTertiary} />
            <Text style={styles.noWorkoutText}>No program active</Text>
            <Button
              label="Browse Programs"
              variant="ghost"
              size="sm"
              onPress={() => router.push('/programs')}
            />
          </Card>
        )}

        {/* Weekly Stats */}
        <Text style={styles.sectionTitle}>This Week</Text>
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{stats.count}</Text>
            <Text style={styles.statLabel}>Workouts</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>
              {stats.volume >= 1000
                ? `${(stats.volume / 1000).toFixed(1)}k`
                : stats.volume}
            </Text>
            <Text style={styles.statLabel}>lbs Moved</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{stats.count >= 3 ? '🔥' : '📈'}</Text>
            <Text style={styles.statLabel}>{stats.count >= 3 ? 'On Track' : 'Keep Going'}</Text>
          </Card>
        </View>

        {/* Recent Workouts */}
        {recent.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Recent</Text>
            {recent.map((log) => (
              <Card key={log.id} style={styles.recentCard} variant="surface">
                <View style={styles.recentRow}>
                  <View>
                    <Text style={styles.recentName}>{log.name}</Text>
                    <Text style={styles.recentDate}>
                      {new Date(log.date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                  </View>
                  <View style={styles.recentRight}>
                    <Text style={styles.recentStat}>{formatDuration(log.duration)}</Text>
                    <Text style={styles.recentStatLabel}>
                      {Math.round(totalVolume(log)).toLocaleString()} lbs
                    </Text>
                  </View>
                </View>
              </Card>
            ))}
          </>
        )}

        <View style={styles.bottomPad} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { padding: 20 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 28,
  },
  greeting: { fontSize: 28, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  date: { fontSize: 15, color: Colors.textSecondary },
  logoMark: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontSize: 22 },

  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
    marginTop: 4,
  },

  todayCard: { marginBottom: 24 },
  todayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  todayProgramName: { fontSize: 12, color: Colors.primary, fontWeight: '600', marginBottom: 2 },
  todayWorkoutName: { fontSize: 20, fontWeight: '700', color: Colors.text },
  dayBadge: {
    backgroundColor: Colors.primaryMuted,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dayBadgeText: { color: Colors.primary, fontSize: 12, fontWeight: '600' },

  exercisePreview: { marginBottom: 16 },
  exerciseItem: { fontSize: 14, color: Colors.textSecondary, marginBottom: 4 },
  exerciseSets: { color: Colors.textTertiary },
  exerciseMore: { fontSize: 13, color: Colors.textTertiary, marginTop: 2 },
  startBtn: { marginTop: 4 },

  noWorkoutCard: { alignItems: 'center', gap: 10, paddingVertical: 24, marginBottom: 24 },
  noWorkoutText: { color: Colors.textSecondary, fontSize: 15 },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 16 },
  statValue: { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  statLabel: { fontSize: 11, color: Colors.textSecondary, fontWeight: '500' },

  recentCard: { marginBottom: 10 },
  recentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  recentName: { fontSize: 15, fontWeight: '600', color: Colors.text, marginBottom: 2 },
  recentDate: { fontSize: 12, color: Colors.textSecondary },
  recentRight: { alignItems: 'flex-end' },
  recentStat: { fontSize: 15, fontWeight: '600', color: Colors.primary },
  recentStatLabel: { fontSize: 12, color: Colors.textSecondary },

  bottomPad: { height: 20 },
});
