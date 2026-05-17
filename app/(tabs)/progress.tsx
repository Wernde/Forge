import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Colors } from '@/constants/colors';
import { Card } from '@/components/ui/Card';
import { useWorkoutHistory } from '@/hooks/useWorkoutStore';
import { EXERCISE_MAP } from '@/constants/exercises';
import { WorkoutLog } from '@/types';

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

function totalVolume(log: WorkoutLog) {
  return log.exercises.reduce(
    (acc, ex) => acc + ex.sets.reduce((s, set) => s + set.weight * set.reps, 0),
    0,
  );
}

function getStreak(history: WorkoutLog[]) {
  if (history.length === 0) return 0;
  const sorted = [...history].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
  let streak = 0;
  let current = new Date();
  current.setHours(0, 0, 0, 0);

  for (const log of sorted) {
    const logDate = new Date(log.date);
    logDate.setHours(0, 0, 0, 0);
    const diff = Math.round((current.getTime() - logDate.getTime()) / 86400000);
    if (diff <= 1) {
      streak++;
      current = logDate;
    } else {
      break;
    }
  }
  return streak;
}

function getLast30DaysData(history: WorkoutLog[]) {
  const result: { label: string; volume: number }[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const dayLogs = history.filter((log) => {
      const ld = new Date(log.date);
      ld.setHours(0, 0, 0, 0);
      return ld.getTime() === d.getTime();
    });
    result.push({
      label: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()],
      volume: dayLogs.reduce((acc, l) => acc + totalVolume(l), 0),
    });
  }
  return result;
}

function getPersonalRecords(history: WorkoutLog[]) {
  const prs: Record<string, { weight: number; reps: number; date: string }> = {};
  for (const log of history) {
    for (const ex of log.exercises) {
      for (const set of ex.sets) {
        if (!prs[ex.exerciseId] || set.weight > prs[ex.exerciseId].weight) {
          prs[ex.exerciseId] = { weight: set.weight, reps: set.reps, date: log.date };
        }
      }
    }
  }
  return Object.entries(prs)
    .map(([exId, pr]) => ({ exId, ...pr }))
    .sort((a, b) => b.weight - a.weight);
}

export default function ProgressScreen() {
  const { history, loading } = useWorkoutHistory();

  const streak = useMemo(() => getStreak(history), [history]);
  const weekData = useMemo(() => getLast30DaysData(history), [history]);
  const prs = useMemo(() => getPersonalRecords(history), [history]);
  const totalWorkouts = history.length;
  const totalVol = useMemo(
    () => history.reduce((acc, l) => acc + totalVolume(l), 0),
    [history],
  );

  const maxVolume = Math.max(...weekData.map((d) => d.volume), 1);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingWrap}>
          <Text style={styles.loadingText}>Loading…</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Progress</Text>

        {/* Summary stats */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statVal}>{streak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
            {streak > 0 && <Text style={styles.statEmoji}>🔥</Text>}
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statVal}>{totalWorkouts}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statVal}>
              {totalVol >= 1000000
                ? `${(totalVol / 1000000).toFixed(1)}M`
                : totalVol >= 1000
                ? `${(totalVol / 1000).toFixed(0)}k`
                : Math.round(totalVol)}
            </Text>
            <Text style={styles.statLabel}>lbs Lifted</Text>
          </Card>
        </View>

        {/* Weekly volume bar chart */}
        <Text style={styles.sectionTitle}>This Week</Text>
        <Card style={styles.chartCard}>
          <View style={styles.chart}>
            {weekData.map((d, i) => {
              const height = maxVolume > 0 ? (d.volume / maxVolume) * 80 : 0;
              const isToday = i === weekData.length - 1;
              return (
                <View key={i} style={styles.chartBar}>
                  <View style={styles.barContainer}>
                    <View
                      style={[
                        styles.bar,
                        { height: Math.max(height, d.volume > 0 ? 4 : 0) },
                        isToday && styles.barToday,
                      ]}
                    />
                  </View>
                  <Text style={[styles.barLabel, isToday && styles.barLabelToday]}>
                    {d.label}
                  </Text>
                </View>
              );
            })}
          </View>
          {history.length === 0 && (
            <Text style={styles.chartEmpty}>Log your first workout to see your volume chart.</Text>
          )}
        </Card>

        {/* Personal Records */}
        {prs.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Personal Records</Text>
            {prs.slice(0, 8).map(({ exId, weight, reps, date }) => {
              const ex = EXERCISE_MAP[exId];
              return (
                <Card key={exId} style={styles.prCard} variant="surface">
                  <View style={styles.prRow}>
                    <Text style={styles.prExercise} numberOfLines={1}>
                      {ex?.name ?? exId}
                    </Text>
                    <View style={styles.prRight}>
                      <Text style={styles.prWeight}>{weight} lbs</Text>
                      <Text style={styles.prReps}>× {reps}</Text>
                    </View>
                  </View>
                  <Text style={styles.prDate}>
                    {new Date(date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </Text>
                </Card>
              );
            })}
          </>
        )}

        {/* Recent workout history */}
        {history.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Workout History</Text>
            {history.slice(0, 10).map((log) => (
              <Card key={log.id} style={styles.histCard} variant="surface">
                <View style={styles.histRow}>
                  <View>
                    <Text style={styles.histName}>{log.name}</Text>
                    <Text style={styles.histDate}>
                      {new Date(log.date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                  </View>
                  <View style={styles.histRight}>
                    <Text style={styles.histDuration}>{formatDuration(log.duration)}</Text>
                    <Text style={styles.histVolume}>
                      {Math.round(totalVolume(log)).toLocaleString()} lbs
                    </Text>
                  </View>
                </View>
                {/* Exercise summary */}
                <Text style={styles.histExercises} numberOfLines={1}>
                  {log.exercises
                    .map((e) => EXERCISE_MAP[e.exerciseId]?.name ?? e.exerciseId)
                    .join(' · ')}
                </Text>
              </Card>
            ))}
          </>
        )}

        {history.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📈</Text>
            <Text style={styles.emptyTitle}>No workouts yet</Text>
            <Text style={styles.emptySubtitle}>
              Complete your first workout to see your progress here.
            </Text>
          </View>
        )}

        <View style={styles.bottomPad} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20 },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: Colors.textSecondary },

  screenTitle: { fontSize: 32, fontWeight: '700', color: Colors.text, marginBottom: 20 },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 16, position: 'relative' },
  statVal: { fontSize: 24, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  statLabel: { fontSize: 11, color: Colors.textSecondary, fontWeight: '500' },
  statEmoji: { position: 'absolute', top: 8, right: 8, fontSize: 14 },

  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },

  chartCard: { marginBottom: 24 },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 100,
    gap: 4,
  },
  chartBar: { flex: 1, alignItems: 'center' },
  barContainer: { flex: 1, justifyContent: 'flex-end', width: '100%', alignItems: 'center' },
  bar: {
    width: '70%',
    backgroundColor: Colors.card,
    borderRadius: 4,
    minWidth: 6,
  },
  barToday: { backgroundColor: Colors.primary },
  barLabel: { fontSize: 11, color: Colors.textTertiary, marginTop: 6, fontWeight: '500' },
  barLabelToday: { color: Colors.primary },
  chartEmpty: { fontSize: 13, color: Colors.textTertiary, textAlign: 'center', marginTop: 8 },

  prCard: { marginBottom: 8 },
  prRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  prExercise: { fontSize: 14, fontWeight: '600', color: Colors.text, flex: 1 },
  prRight: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  prWeight: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  prReps: { fontSize: 12, color: Colors.textSecondary },
  prDate: { fontSize: 11, color: Colors.textTertiary },

  histCard: { marginBottom: 8 },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 },
  histName: { fontSize: 15, fontWeight: '600', color: Colors.text, marginBottom: 2 },
  histDate: { fontSize: 12, color: Colors.textSecondary },
  histRight: { alignItems: 'flex-end' },
  histDuration: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  histVolume: { fontSize: 12, color: Colors.textSecondary },
  histExercises: { fontSize: 12, color: Colors.textTertiary },

  emptyState: { alignItems: 'center', paddingTop: 60, gap: 10 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: Colors.text },
  emptySubtitle: { fontSize: 15, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },

  bottomPad: { height: 20 },
});
