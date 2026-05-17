import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/constants/colors';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SetRow } from '@/components/workout/SetRow';
import { RestTimer } from '@/components/workout/RestTimer';
import {
  useActiveWorkout,
  useWorkoutHistory,
  useActiveProgram,
  ActiveSet,
} from '@/hooks/useWorkoutStore';
import { PROGRAM_MAP } from '@/constants/programs';
import { EXERCISE_MAP, EXERCISES } from '@/constants/exercises';
import { ProgramDay } from '@/types';

// ── Elapsed timer ────────────────────────────────────────────────────────────

function useElapsed(startedAt: number | null) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!startedAt) return;
    const iv = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(iv);
  }, [startedAt]);
  return elapsed;
}

function formatElapsed(s: number) {
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// ── Exercise Picker ──────────────────────────────────────────────────────────

function ExercisePicker({
  currentIds,
  onSelect,
  onClose,
}: {
  currentIds: string[];
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const available = EXERCISES.filter(
    (e) =>
      !currentIds.includes(e.id) &&
      e.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <View style={pickerStyles.overlay}>
      <View style={pickerStyles.sheet}>
        <View style={pickerStyles.handle} />
        <View style={pickerStyles.header}>
          <Text style={pickerStyles.title}>Add Exercise</Text>
          <TouchableOpacity onPress={onClose} hitSlop={8}>
            <Ionicons name="close" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>
        <TextInput
          style={pickerStyles.search}
          placeholder="Search exercises…"
          placeholderTextColor={Colors.textTertiary}
          value={query}
          onChangeText={setQuery}
          autoFocus
        />
        <ScrollView showsVerticalScrollIndicator={false}>
          {available.map((ex) => (
            <TouchableOpacity
              key={ex.id}
              style={pickerStyles.row}
              onPress={() => { onSelect(ex.id); onClose(); }}
            >
              <View>
                <Text style={pickerStyles.exName}>{ex.name}</Text>
                <Text style={pickerStyles.exMuscle}>
                  {ex.primaryMuscles.join(', ')}
                </Text>
              </View>
              <Ionicons name="add-circle-outline" size={20} color={Colors.primary} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

// ── Main Session Screen ───────────────────────────────────────────────────────

export default function SessionScreen() {
  const { dayId, custom } = useLocalSearchParams<{ dayId?: string; custom?: string }>();
  const {
    workout,
    startWorkout,
    updateSet,
    addSet,
    addExercise,
    finishWorkout,
    discardWorkout,
  } = useActiveWorkout();
  const { saveWorkout } = useWorkoutHistory();
  const { activeProgram, advanceDay } = useActiveProgram();

  const [initialized, setInitialized] = useState(false);
  const [restTimer, setRestTimer] = useState<{ visible: boolean; seconds: number }>({
    visible: false,
    seconds: 90,
  });
  const [showPicker, setShowPicker] = useState(false);

  const elapsed = useElapsed(workout?.startedAt ?? null);

  const getProgramDay = useCallback((): ProgramDay | null => {
    if (!dayId || !activeProgram) return null;
    const program = PROGRAM_MAP[activeProgram.programId];
    return program?.schedule.find((d) => d.id === dayId) ?? null;
  }, [dayId, activeProgram]);

  useEffect(() => {
    if (initialized || workout) { setInitialized(true); return; }
    setInitialized(true);
    const day = getProgramDay();
    if (day) {
      startWorkout(day.name, day.exercises.map((e) => e.exerciseId));
    } else {
      startWorkout('Quick Workout', []);
    }
  }, [initialized]);

  const handleFinish = async () => {
    const log = await finishWorkout();
    if (!log) return;
    await saveWorkout(log);
    const program = activeProgram ? PROGRAM_MAP[activeProgram.programId] : null;
    if (program) await advanceDay(program.schedule.length);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const handleDiscard = () => {
    Alert.alert(
      'Discard Workout',
      'Your logged sets will be lost.',
      [
        { text: 'Keep Going', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: async () => { await discardWorkout(); router.back(); },
        },
      ],
    );
  };

  if (!workout) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.loadingText}>Loading workout…</Text>
        </View>
      </SafeAreaView>
    );
  }

  const day = getProgramDay();

  return (
    <SafeAreaView style={styles.safe}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={handleDiscard} hitSlop={12}>
          <Ionicons name="close" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
        <View style={styles.topCenter}>
          <Text style={styles.workoutTitle}>{workout.name}</Text>
          <Text style={styles.elapsed}>{formatElapsed(elapsed)}</Text>
        </View>
        <Button label="Finish" size="sm" onPress={handleFinish} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {workout.exercises.map((ex, exIdx) => {
          const exercise = EXERCISE_MAP[ex.exerciseId];
          const programEx = day?.exercises.find((pe) => pe.exerciseId === ex.exerciseId);
          const restSeconds = programEx?.restSeconds ?? 90;

          return (
            <Card key={`${ex.exerciseId}-${exIdx}`} style={styles.exerciseCard}>
              {/* Header */}
              <View style={styles.exHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.exName}>{exercise?.name ?? ex.exerciseId}</Text>
                  {programEx && (
                    <Text style={styles.exTarget}>
                      Target: {programEx.sets}×{programEx.reps}
                      {programEx.restSeconds ? ` · ${programEx.restSeconds}s rest` : ''}
                    </Text>
                  )}
                </View>
                <TouchableOpacity
                  onPress={() =>
                    router.push({ pathname: '/exercise/[id]', params: { id: ex.exerciseId } })
                  }
                  hitSlop={8}
                  style={styles.infoBtn}
                >
                  <Ionicons name="information-circle-outline" size={22} color={Colors.primary} />
                </TouchableOpacity>
              </View>

              {/* Column labels */}
              <View style={styles.colRow}>
                <Text style={[styles.colLabel, { width: 20 }]}>#</Text>
                <Text style={[styles.colLabel, { flex: 1, textAlign: 'center' }]}>Prev</Text>
                <Text style={[styles.colLabel, { width: 52, textAlign: 'center' }]}>lbs</Text>
                <Text style={[styles.colLabel, { width: 18 }]} />
                <Text style={[styles.colLabel, { width: 52, textAlign: 'center' }]}>reps</Text>
                <Text style={[styles.colLabel, { width: 32 }]} />
              </View>

              {/* Sets */}
              {ex.sets.map((set, setIdx) => (
                <SetRow
                  key={set.id}
                  setNumber={setIdx + 1}
                  set={set}
                  onUpdate={(patch) => updateSet(exIdx, setIdx, patch)}
                  onComplete={() => {
                    updateSet(exIdx, setIdx, { completed: true });
                    setRestTimer({ visible: true, seconds: restSeconds });
                  }}
                />
              ))}

              <TouchableOpacity onPress={() => addSet(exIdx)} style={styles.addSetBtn}>
                <Ionicons name="add-circle-outline" size={16} color={Colors.primary} />
                <Text style={styles.addSetText}>Add Set</Text>
              </TouchableOpacity>
            </Card>
          );
        })}

        {/* Add exercise */}
        <Button
          label="+ Add Exercise"
          variant="secondary"
          onPress={() => setShowPicker(true)}
          style={{ marginBottom: 16 }}
        />

        <Button label="Finish Workout" onPress={handleFinish} size="lg" />
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Rest timer overlay */}
      {restTimer.visible && (
        <RestTimer
          seconds={restTimer.seconds}
          onDismiss={() => setRestTimer((r) => ({ ...r, visible: false }))}
        />
      )}

      {/* Exercise picker sheet */}
      {showPicker && (
        <ExercisePicker
          currentIds={workout.exercises.map((e) => e.exerciseId)}
          onSelect={addExercise}
          onClose={() => setShowPicker(false)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: Colors.textSecondary, fontSize: 16 },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  topCenter: { alignItems: 'center' },
  workoutTitle: { fontSize: 14, fontWeight: '700', color: Colors.text },
  elapsed: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },

  scroll: { flex: 1 },
  content: { padding: 16, gap: 12 },

  exerciseCard: {},
  exHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  exName: { fontSize: 17, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  exTarget: { fontSize: 12, color: Colors.textSecondary },
  infoBtn: { paddingLeft: 8 },

  colRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  colLabel: {
    fontSize: 10,
    color: Colors.textTertiary,
    fontWeight: '700',
    textTransform: 'uppercase',
  },

  addSetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  addSetText: { color: Colors.primary, fontSize: 13, fontWeight: '600' },
});

const pickerStyles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
    zIndex: 200,
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '75%',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: { fontSize: 18, fontWeight: '700', color: Colors.text },
  search: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: Colors.text,
    fontSize: 15,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  exName: { fontSize: 15, fontWeight: '600', color: Colors.text, marginBottom: 2 },
  exMuscle: { fontSize: 12, color: Colors.textSecondary, textTransform: 'capitalize' },
});
