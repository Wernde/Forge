import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import YoutubeIframe from 'react-native-youtube-iframe';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { getDatabase } from '../db/database';
import { getCurrentPR, getProgressForExercise } from '../db/queries';
import { estimate1RM } from '../utils/prDetection';
import { displayWeight } from '../utils/units';

export default function ExerciseDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { exerciseId } = route.params;

  const [exercise, setExercise] = useState(null);
  const [pr, setPR] = useState(null);
  const [recentSets, setRecentSets] = useState([]);

  useEffect(() => {
    loadData();
  }, [exerciseId]);

  async function loadData() {
    const db = getDatabase();
    const ex = await db.getFirstAsync('SELECT * FROM exercises WHERE id = ?', [exerciseId]);
    setExercise(ex);

    const prData = await getCurrentPR(exerciseId);
    setPR(prData);

    const sets = await getProgressForExercise(exerciseId, 10);
    setRecentSets(sets);
  }

  if (!exercise) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>{exercise.name}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* YouTube embed */}
        {exercise.youtube_query && (
          <View style={styles.videoContainer}>
            <YoutubeIframe
              height={210}
              play={false}
              videoId=""
              webViewProps={{ scrollEnabled: false }}
            />
            <Text style={styles.videoHint}>
              Search: "{exercise.youtube_query}"
            </Text>
          </View>
        )}

        {/* Muscle info */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>PRIMARY MUSCLE</Text>
          <Text style={styles.muscleText}>{exercise.primary_muscle}</Text>
        </View>

        {exercise.equipment && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>EQUIPMENT</Text>
            <Text style={styles.muscleText}>{exercise.equipment}</Text>
          </View>
        )}

        {/* Instructions */}
        {exercise.instructions && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>HOW TO PERFORM</Text>
            <Text style={styles.instructions}>{exercise.instructions}</Text>
          </View>
        )}

        {/* PR */}
        {pr && (
          <View style={[styles.section, styles.prCard]}>
            <Text style={styles.sectionLabel}>PERSONAL RECORD</Text>
            <Text style={styles.prWeight}>{displayWeight(pr.weight_kg)} × {pr.reps}</Text>
            {pr.estimated_1rm && (
              <Text style={styles.prEst}>Est. 1RM: {displayWeight(Math.round(pr.estimated_1rm))}</Text>
            )}
          </View>
        )}

        {/* Recent sets */}
        {recentSets.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>RECENT SETS</Text>
            {recentSets.map((s, i) => (
              <View key={i} style={styles.setRow}>
                <Text style={styles.setDate}>
                  {new Date(s.started_at).toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'short'
                  })}
                </Text>
                <Text style={styles.setData}>{displayWeight(s.weight_kg)} × {s.reps}</Text>
                <Text style={styles.setEstRM}>~{Math.round(estimate1RM(s.weight_kg, s.reps))} kg 1RM</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { color: colors.textPrimary, fontSize: 17, fontWeight: '700', flex: 1, textAlign: 'center', marginHorizontal: 8 },
  scroll: { padding: 16, paddingBottom: 40 },
  videoContainer: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 20,
  },
  videoHint: { color: colors.textSecondary, fontSize: 12, padding: 10, textAlign: 'center' },
  section: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
  },
  muscleText: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  instructions: { color: colors.textPrimary, fontSize: 15, lineHeight: 22 },
  prCard: { borderLeftWidth: 3, borderLeftColor: colors.accent },
  prWeight: { color: colors.textPrimary, fontSize: 22, fontWeight: '700' },
  prEst: { color: colors.textSecondary, fontSize: 14, marginTop: 4 },
  setRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  setDate: { color: colors.textSecondary, fontSize: 13, width: 70 },
  setData: { color: colors.textPrimary, fontSize: 15, fontWeight: '600', flex: 1, textAlign: 'center' },
  setEstRM: { color: colors.offline, fontSize: 13 },
});
