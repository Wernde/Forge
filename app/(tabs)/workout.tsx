import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useActiveProgram } from '@/hooks/useWorkoutStore';
import { PROGRAM_MAP } from '@/constants/programs';
import { EXERCISE_MAP } from '@/constants/exercises';

export default function WorkoutTab() {
  const { activeProgram } = useActiveProgram();

  const program = activeProgram ? PROGRAM_MAP[activeProgram.programId] : null;
  const dayIndex = activeProgram
    ? activeProgram.currentDayIndex % (program?.schedule.length ?? 1)
    : 0;
  const todayWorkout = program?.schedule[dayIndex];

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.screenTitle}>Workout</Text>

        {todayWorkout && program ? (
          <>
            <Card style={styles.featuredCard}>
              <Text style={styles.programLabel}>{program.name}</Text>
              <Text style={styles.workoutName}>{todayWorkout.name}</Text>
              <Text style={styles.exerciseCount}>
                {todayWorkout.exercises.length} exercises
              </Text>

              <View style={styles.exerciseList}>
                {todayWorkout.exercises.map((pe, i) => {
                  const ex = EXERCISE_MAP[pe.exerciseId];
                  return (
                    <View key={pe.exerciseId} style={styles.exRow}>
                      <Text style={styles.exNumber}>{i + 1}</Text>
                      <View style={styles.exInfo}>
                        <Text style={styles.exName}>{ex?.name ?? pe.exerciseId}</Text>
                        <Text style={styles.exSets}>{pe.sets} sets · {pe.reps} reps</Text>
                      </View>
                      <Text style={styles.exRest}>{pe.restSeconds}s rest</Text>
                    </View>
                  );
                })}
              </View>

              <Button
                label="Begin Workout"
                onPress={() =>
                  router.push({
                    pathname: '/workout/session',
                    params: { dayId: todayWorkout.id },
                  })
                }
                style={styles.beginBtn}
              />
            </Card>

            <Button
              label="Quick Workout (no program)"
              variant="secondary"
              onPress={() =>
                router.push({ pathname: '/workout/session', params: { custom: '1' } })
              }
            />
          </>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.iconWrap}>
              <Ionicons name="barbell" size={48} color={Colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Ready to lift?</Text>
            <Text style={styles.emptySubtitle}>
              Start a quick workout or follow a program to track your progress.
            </Text>
            <Button
              label="Start Quick Workout"
              onPress={() =>
                router.push({ pathname: '/workout/session', params: { custom: '1' } })
              }
              style={styles.quickBtn}
            />
            <Button
              label="Browse Programs"
              variant="secondary"
              onPress={() => router.push('/programs')}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, padding: 20 },
  screenTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 20,
  },

  featuredCard: { marginBottom: 16 },
  programLabel: { fontSize: 12, color: Colors.primary, fontWeight: '600', marginBottom: 4 },
  workoutName: { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  exerciseCount: { fontSize: 13, color: Colors.textSecondary, marginBottom: 16 },

  exerciseList: { gap: 12, marginBottom: 20 },
  exRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  exNumber: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: Colors.primaryMuted,
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 24,
  },
  exInfo: { flex: 1 },
  exName: { fontSize: 14, fontWeight: '600', color: Colors.text },
  exSets: { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  exRest: { fontSize: 12, color: Colors.textTertiary },
  beginBtn: { marginTop: 4 },

  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60, gap: 12 },
  iconWrap: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTitle: { fontSize: 24, fontWeight: '700', color: Colors.text },
  emptySubtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  quickBtn: { width: '100%', marginTop: 8 },
});
