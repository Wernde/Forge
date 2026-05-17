import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../constants/colors';
import SetRow from './SetRow';

export default function ExerciseBlock({
  exercise, sets, sessionId, onLogSet, onSetChange
}) {
  const navigation = useNavigation();

  return (
    <View style={styles.block}>
      <View style={styles.exHeader}>
        <View>
          <Text style={styles.exName}>{exercise.name}</Text>
          <Text style={styles.exMuscle}>{exercise.primary_muscle}</Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('ExerciseDetail', {
            exerciseId: exercise.exercise_id || exercise.id
          })}
        >
          <Text style={styles.formLink}>Watch Form</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.colHeaders}>
        <Text style={[styles.colHeader, { width: 36 }]}>SET</Text>
        <Text style={[styles.colHeader, { flex: 1 }]}>PREV</Text>
        <Text style={[styles.colHeader, { width: 80 }]}>KG</Text>
        <Text style={[styles.colHeader, { width: 64 }]}>REPS</Text>
        <View style={{ width: 48 }} />
      </View>

      {sets.map((set, index) => (
        <SetRow
          key={index}
          setNumber={index + 1}
          set={set}
          exerciseId={exercise.exercise_id || exercise.id}
          sessionId={sessionId}
          onLog={() => onLogSet(index)}
          onChange={(field, value) => onSetChange(index, field, value)}
        />
      ))}

      <TouchableOpacity
        style={styles.addSet}
        onPress={() => onSetChange(sets.length, 'weight', '')}
      >
        <Text style={styles.addSetText}>+ Add Set</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  exHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  exName: { color: colors.textPrimary, fontSize: 17, fontWeight: '700' },
  exMuscle: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  formLink: { color: colors.accent, fontSize: 14, fontWeight: '500' },

  colHeaders: { flexDirection: 'row', marginBottom: 8, alignItems: 'center' },
  colHeader: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },

  addSet: {
    marginTop: 8,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  addSetText: { color: colors.textSecondary, fontSize: 15 },
});
