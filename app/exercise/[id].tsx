import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Card } from '@/components/ui/Card';
import { MuscleTag } from '@/components/ui/MuscleTag';
import { EXERCISE_MAP } from '@/constants/exercises';

const EQUIPMENT_LABELS: Record<string, string> = {
  barbell: 'Barbell',
  dumbbell: 'Dumbbell',
  machine: 'Machine',
  cable: 'Cable',
  bodyweight: 'Bodyweight',
  kettlebell: 'Kettlebell',
  bands: 'Resistance Bands',
};

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = EXERCISE_MAP[id ?? ''];

  if (!exercise) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.error}>Exercise not found.</Text>
      </SafeAreaView>
    );
  }

  const openVideo = () => {
    if (!exercise.youtubeId) return;
    Linking.openURL(`https://www.youtube.com/watch?v=${exercise.youtubeId}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Title */}
        <Text style={styles.name}>{exercise.name}</Text>

        {/* Equipment badge */}
        <View style={styles.equipRow}>
          <Ionicons name="build-outline" size={14} color={Colors.textSecondary} />
          <Text style={styles.equipText}>{EQUIPMENT_LABELS[exercise.equipment]}</Text>
        </View>

        {/* Muscle groups */}
        <Card style={styles.musclesCard}>
          <Text style={styles.muscleTitle}>Primary Muscles</Text>
          <View style={styles.tagRow}>
            {exercise.primaryMuscles.map((m) => (
              <MuscleTag key={m} muscle={m} />
            ))}
          </View>
          {exercise.secondaryMuscles.length > 0 && (
            <>
              <Text style={[styles.muscleTitle, { marginTop: 10 }]}>Secondary</Text>
              <View style={styles.tagRow}>
                {exercise.secondaryMuscles.map((m) => (
                  <MuscleTag key={m} muscle={m} />
                ))}
              </View>
            </>
          )}
        </Card>

        {/* Form video */}
        {exercise.youtubeId && (
          <TouchableOpacity onPress={openVideo} activeOpacity={0.8}>
            <Card style={styles.videoCard}>
              <View style={styles.videoInner}>
                <View style={styles.playIcon}>
                  <Ionicons name="play" size={28} color="#fff" />
                </View>
                <View>
                  <Text style={styles.videoTitle}>Watch Form Guide</Text>
                  <Text style={styles.videoSub}>Opens YouTube</Text>
                </View>
                <Ionicons
                  name="open-outline"
                  size={16}
                  color={Colors.textTertiary}
                  style={{ marginLeft: 'auto' }}
                />
              </View>
            </Card>
          </TouchableOpacity>
        )}

        {/* Instructions */}
        <Text style={styles.sectionTitle}>How To</Text>
        {exercise.instructions.map((step, i) => (
          <View key={i} style={styles.stepRow}>
            <View style={styles.stepNum}>
              <Text style={styles.stepNumText}>{i + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}

        {/* Tips */}
        <Card style={styles.tipsCard}>
          <View style={styles.tipsHeader}>
            <Ionicons name="bulb-outline" size={16} color={Colors.warning} />
            <Text style={styles.tipsTitle}>Pro Tip</Text>
          </View>
          <Text style={styles.tipsText}>{exercise.tips}</Text>
        </Card>

        <View style={styles.bottomPad} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20 },

  name: { fontSize: 28, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  equipRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 20 },
  equipText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },

  musclesCard: { marginBottom: 16 },
  muscleTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap' },

  videoCard: {
    marginBottom: 24,
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  videoInner: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  playIcon: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#FF0000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoTitle: { fontSize: 15, fontWeight: '600', color: Colors.text, marginBottom: 2 },
  videoSub: { fontSize: 12, color: Colors.textSecondary },

  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 14,
  },

  stepRow: { flexDirection: 'row', gap: 12, marginBottom: 14, alignItems: 'flex-start' },
  stepNum: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepNumText: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  stepText: { flex: 1, fontSize: 15, color: Colors.text, lineHeight: 22, paddingTop: 2 },

  tipsCard: { marginTop: 8, borderWidth: 1, borderColor: `${Colors.warning}33` },
  tipsHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  tipsTitle: { fontSize: 13, fontWeight: '700', color: Colors.warning },
  tipsText: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },

  bottomPad: { height: 40 },
  error: { color: Colors.error, padding: 20 },
});
