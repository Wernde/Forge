import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Colors } from '@/constants/colors';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PROGRAM_MAP } from '@/constants/programs';
import { EXERCISE_MAP } from '@/constants/exercises';
import { useActiveProgram } from '@/hooks/useWorkoutStore';

const GOAL_LABELS: Record<string, string> = {
  strength: 'Strength',
  hypertrophy: 'Hypertrophy',
  endurance: 'Endurance',
  general: 'General Fitness',
};

export default function ProgramDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const program = PROGRAM_MAP[id ?? ''];
  const { activeProgram, startProgram, stopProgram } = useActiveProgram();

  if (!program) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.error}>Program not found.</Text>
      </SafeAreaView>
    );
  }

  const isActive = activeProgram?.programId === program.id;

  const handleStart = () => {
    if (activeProgram && !isActive) {
      Alert.alert(
        'Switch Program',
        'You have an active program. Switch to this one?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Switch', onPress: () => { startProgram(program.id); router.back(); } },
        ],
      );
    } else {
      startProgram(program.id);
      router.back();
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.programName}>{program.name}</Text>
        <Text style={styles.programDesc}>{program.description}</Text>

        {/* Meta chips */}
        <View style={styles.metaRow}>
          <MetaChip label={program.difficulty} />
          <MetaChip label={`${program.daysPerWeek} days/wk`} />
          <MetaChip label={GOAL_LABELS[program.goal]} highlight />
        </View>

        {/* Schedule */}
        <Text style={styles.sectionTitle}>Schedule</Text>
        {program.schedule.map((day, dayIdx) => (
          <Card key={day.id} style={styles.dayCard} variant="surface">
            <Text style={styles.dayName}>{day.name}</Text>
            {day.exercises.map((pe, i) => {
              const ex = EXERCISE_MAP[pe.exerciseId];
              return (
                <View key={pe.exerciseId} style={styles.exerciseRow}>
                  <Text style={styles.exerciseNum}>{i + 1}</Text>
                  <View style={styles.exerciseInfo}>
                    <Text style={styles.exerciseName}>{ex?.name ?? pe.exerciseId}</Text>
                    {pe.notes && (
                      <Text style={styles.exerciseNote}>{pe.notes}</Text>
                    )}
                  </View>
                  <Text style={styles.exerciseSets}>{pe.sets}×{pe.reps}</Text>
                </View>
              );
            })}
          </Card>
        ))}

        {/* CTA */}
        <View style={styles.ctaSection}>
          {isActive ? (
            <Button label="Stop Program" variant="danger" onPress={stopProgram} />
          ) : (
            <Button label="Start This Program" onPress={handleStart} size="lg" />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MetaChip({ label, highlight = false }: { label: string; highlight?: boolean }) {
  return (
    <View style={[styles.chip, highlight && styles.chipHighlight]}>
      <Text style={[styles.chipText, highlight && styles.chipTextHighlight]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20, paddingBottom: 40 },

  programName: { fontSize: 28, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  programDesc: { fontSize: 15, color: Colors.textSecondary, lineHeight: 22, marginBottom: 16 },

  metaRow: { flexDirection: 'row', gap: 8, marginBottom: 28, flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: Colors.card,
  },
  chipHighlight: { backgroundColor: Colors.primaryMuted },
  chipText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500', textTransform: 'capitalize' },
  chipTextHighlight: { color: Colors.primary },

  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },

  dayCard: { marginBottom: 10 },
  dayName: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 12 },

  exerciseRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  exerciseNum: {
    width: 20,
    height: 20,
    borderRadius: 5,
    backgroundColor: Colors.card,
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 20,
  },
  exerciseInfo: { flex: 1 },
  exerciseName: { fontSize: 14, fontWeight: '600', color: Colors.text },
  exerciseNote: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  exerciseSets: { fontSize: 13, color: Colors.primary, fontWeight: '600' },

  ctaSection: { marginTop: 24 },
  error: { color: Colors.error, padding: 20 },
});
