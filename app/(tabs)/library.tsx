import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Card } from '@/components/ui/Card';
import { MuscleTag } from '@/components/ui/MuscleTag';
import { EXERCISES } from '@/constants/exercises';
import { MuscleGroup } from '@/types';

const MUSCLE_FILTERS: MuscleGroup[] = [
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'quads',
  'hamstrings',
  'glutes',
  'core',
];

const EQUIPMENT_LABELS: Record<string, string> = {
  barbell: '🏋️',
  dumbbell: '💪',
  machine: '🔧',
  cable: '🔗',
  bodyweight: '🤸',
  kettlebell: '🪝',
  bands: '🎗️',
};

export default function LibraryScreen() {
  const [query, setQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | null>(null);

  const filtered = useMemo(() => {
    return EXERCISES.filter((ex) => {
      const matchesQuery = ex.name.toLowerCase().includes(query.toLowerCase());
      const matchesMuscle =
        !selectedMuscle ||
        ex.primaryMuscles.includes(selectedMuscle) ||
        ex.secondaryMuscles.includes(selectedMuscle);
      return matchesQuery && matchesMuscle;
    });
  }, [query, selectedMuscle]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.screenTitle}>Exercise Library</Text>

        {/* Search */}
        <View style={styles.searchWrapper}>
          <Ionicons name="search" size={16} color={Colors.textTertiary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search exercises…"
            placeholderTextColor={Colors.textTertiary}
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={16} color={Colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Muscle filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          <TouchableOpacity
            style={[styles.filterChip, !selectedMuscle && styles.filterChipActive]}
            onPress={() => setSelectedMuscle(null)}
          >
            <Text style={[styles.filterText, !selectedMuscle && styles.filterTextActive]}>All</Text>
          </TouchableOpacity>
          {MUSCLE_FILTERS.map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.filterChip, selectedMuscle === m && styles.filterChipActive]}
              onPress={() => setSelectedMuscle(selectedMuscle === m ? null : m)}
            >
              <Text
                style={[styles.filterText, selectedMuscle === m && styles.filterTextActive]}
              >
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Count */}
        <Text style={styles.resultCount}>
          {filtered.length} exercise{filtered.length !== 1 ? 's' : ''}
        </Text>

        {/* List */}
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item: ex }) => (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                router.push({ pathname: '/exercise/[id]', params: { id: ex.id } })
              }
            >
              <Card style={styles.exCard} variant="surface">
                <View style={styles.exRow}>
                  <View style={styles.equipIcon}>
                    <Text style={styles.equipEmoji}>{EQUIPMENT_LABELS[ex.equipment] ?? '🏋️'}</Text>
                  </View>
                  <View style={styles.exInfo}>
                    <Text style={styles.exName}>{ex.name}</Text>
                    <View style={styles.tagRow}>
                      {ex.primaryMuscles.map((m) => (
                        <MuscleTag key={m} muscle={m} />
                      ))}
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
                </View>
              </Card>
            </TouchableOpacity>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, padding: 20, paddingBottom: 0 },

  screenTitle: { fontSize: 32, fontWeight: '700', color: Colors.text, marginBottom: 16 },

  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
    gap: 8,
  },
  searchIcon: {},
  searchInput: { flex: 1, color: Colors.text, fontSize: 15 },

  filterRow: { gap: 8, paddingBottom: 4, marginBottom: 12 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: { backgroundColor: Colors.primaryMuted, borderColor: Colors.primary },
  filterText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  filterTextActive: { color: Colors.primary },

  resultCount: { fontSize: 12, color: Colors.textTertiary, marginBottom: 10, fontWeight: '500' },

  listContent: { gap: 8, paddingBottom: 100 },
  exCard: { padding: 12 },
  exRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  equipIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  equipEmoji: { fontSize: 20 },
  exInfo: { flex: 1 },
  exName: { fontSize: 15, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap' },
});
