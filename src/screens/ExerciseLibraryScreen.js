import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TextInput,
  TouchableOpacity, StyleSheet, SafeAreaView
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../constants/colors';
import { getAllExercises, searchExercises } from '../db/queries';

const MUSCLE_FILTERS = [
  'All', 'Chest', 'Back', 'Shoulders',
  'Biceps', 'Triceps', 'Quads', 'Hamstrings', 'Glutes', 'Core'
];

export default function ExerciseLibraryScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const isPickerMode = route.params?.pickerMode || false;

  const [exercises, setExercises] = useState([]);
  const [query, setQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('All');

  useEffect(() => { loadExercises(); }, [query, muscleFilter]);

  async function loadExercises() {
    let results = query ? await searchExercises(query) : await getAllExercises();
    if (muscleFilter !== 'All') {
      results = results.filter(e =>
        e.primary_muscle.toLowerCase() === muscleFilter.toLowerCase()
      );
    }
    setExercises(results);
  }

  function handleSelect(exercise) {
    if (isPickerMode && route.params?.onSelect) {
      route.params.onSelect(exercise);
      navigation.goBack();
    } else {
      navigation.navigate('ExerciseDetail', { exerciseId: exercise.id });
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Search exercises..."
        placeholderTextColor={colors.textSecondary}
        value={query}
        onChangeText={setQuery}
      />

      <FlatList
        data={MUSCLE_FILTERS}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.chip, muscleFilter === item && styles.chipActive]}
            onPress={() => setMuscleFilter(item)}
          >
            <Text style={[styles.chipText, muscleFilter === item && styles.chipTextActive]}>
              {item}
            </Text>
          </TouchableOpacity>
        )}
        keyExtractor={item => item}
      />

      <FlatList
        data={exercises}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onPress={() => handleSelect(item)}>
            <View>
              <Text style={styles.exName}>{item.name}</Text>
              <Text style={styles.exMeta}>{item.primary_muscle} · {item.equipment}</Text>
            </View>
            {isPickerMode && <Text style={styles.plus}>+</Text>}
          </TouchableOpacity>
        )}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListEmptyComponent={
          <Text style={styles.empty}>No exercises found.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  search: {
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    margin: 16,
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
  },
  filterList: { paddingLeft: 16, marginBottom: 8, flexGrow: 0 },
  chip: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    height: 36,
  },
  chipActive: { backgroundColor: colors.accent },
  chipText: { color: colors.textSecondary, fontSize: 14, fontWeight: '500' },
  chipTextActive: { color: '#fff' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  exName: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  exMeta: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  plus: { color: colors.accent, fontSize: 24, fontWeight: '600' },
  sep: { height: 1, backgroundColor: colors.border, marginLeft: 20 },
  empty: { color: colors.textSecondary, textAlign: 'center', marginTop: 40 },
});
