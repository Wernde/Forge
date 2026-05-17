import React from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { MuscleGroup } from '@/types';

interface Props {
  muscle: MuscleGroup;
}

export function MuscleTag({ muscle }: Props) {
  const color = Colors.muscleColors[muscle] ?? Colors.textSecondary;
  return (
    <View style={[styles.tag, { backgroundColor: `${color}22` }]}>
      <Text style={[styles.text, { color }]}>{muscle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginRight: 4,
    marginBottom: 4,
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});
