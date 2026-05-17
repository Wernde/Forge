import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/constants/colors';
import { ActiveSet } from '@/hooks/useWorkoutStore';

interface Props {
  setNumber: number;
  set: ActiveSet;
  previousWeight?: string;
  previousReps?: string;
  onUpdate: (patch: Partial<ActiveSet>) => void;
  onComplete: () => void;
}

export function SetRow({
  setNumber,
  set,
  previousWeight,
  previousReps,
  onUpdate,
  onComplete,
}: Props) {
  const handleComplete = () => {
    if (!set.weight || !set.reps) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onComplete();
  };

  return (
    <View style={[styles.row, set.completed && styles.rowCompleted]}>
      {/* Set number */}
      <Text style={styles.setNum}>{setNumber}</Text>

      {/* Previous performance */}
      <Text style={styles.prev}>
        {previousWeight && previousReps
          ? `${previousWeight} × ${previousReps}`
          : '—'}
      </Text>

      {/* Weight input */}
      <TextInput
        style={[styles.input, set.completed && styles.inputDone]}
        value={set.weight}
        onChangeText={(v) => onUpdate({ weight: v })}
        placeholder={previousWeight ?? '0'}
        placeholderTextColor={Colors.textTertiary}
        keyboardType="decimal-pad"
        editable={!set.completed}
        selectTextOnFocus
      />

      <Text style={styles.unit}>lbs</Text>

      {/* Reps input */}
      <TextInput
        style={[styles.input, set.completed && styles.inputDone]}
        value={set.reps}
        onChangeText={(v) => onUpdate({ reps: v })}
        placeholder={previousReps ?? '0'}
        placeholderTextColor={Colors.textTertiary}
        keyboardType="number-pad"
        editable={!set.completed}
        selectTextOnFocus
      />

      {/* Checkmark */}
      <TouchableOpacity
        style={[styles.check, set.completed && styles.checkDone]}
        onPress={set.completed ? () => onUpdate({ completed: false }) : handleComplete}
      >
        <Text style={[styles.checkIcon, set.completed && styles.checkIconDone]}>✓</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 8,
  },
  rowCompleted: {
    opacity: 0.6,
  },
  setNum: {
    width: 20,
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  prev: {
    flex: 1,
    color: Colors.textTertiary,
    fontSize: 12,
    textAlign: 'center',
  },
  input: {
    width: 52,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 7,
    color: Colors.text,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputDone: {
    borderColor: 'transparent',
    backgroundColor: 'transparent',
  },
  unit: {
    color: Colors.textTertiary,
    fontSize: 11,
    width: 18,
  },
  check: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkIcon: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textTertiary,
  },
  checkIconDone: {
    color: '#fff',
  },
});
