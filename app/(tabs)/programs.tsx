import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Card } from '@/components/ui/Card';
import { PROGRAMS } from '@/constants/programs';
import { useActiveProgram } from '@/hooks/useWorkoutStore';
import { Program } from '@/types';

const GOAL_LABELS: Record<Program['goal'], string> = {
  strength: 'Strength',
  hypertrophy: 'Hypertrophy',
  endurance: 'Endurance',
  general: 'General Fitness',
};

const DIFFICULTY_COLORS: Record<Program['difficulty'], string> = {
  beginner: Colors.success,
  intermediate: Colors.warning,
  advanced: Colors.error,
};

export default function ProgramsScreen() {
  const { activeProgram, startProgram, stopProgram } = useActiveProgram();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Programs</Text>

        {/* Active program banner */}
        {activeProgram && (
          <Card style={styles.activeBanner}>
            <View style={styles.activeBannerLeft}>
              <Text style={styles.activeLabel}>Currently Running</Text>
              <Text style={styles.activeName}>
                {PROGRAMS.find((p) => p.id === activeProgram.programId)?.name}
              </Text>
            </View>
            <TouchableOpacity onPress={stopProgram} style={styles.stopBtn}>
              <Ionicons name="stop-circle-outline" size={20} color={Colors.error} />
              <Text style={styles.stopText}>Stop</Text>
            </TouchableOpacity>
          </Card>
        )}

        <Text style={styles.sectionTitle}>Built-In Programs</Text>

        {PROGRAMS.map((program) => {
          const isActive = activeProgram?.programId === program.id;
          return (
            <TouchableOpacity
              key={program.id}
              activeOpacity={0.8}
              onPress={() =>
                router.push({ pathname: '/program/[id]', params: { id: program.id } })
              }
            >
              <Card style={[styles.programCard, isActive && styles.programCardActive]}>
                {/* Top row */}
                <View style={styles.programTop}>
                  <View style={styles.programMeta}>
                    <View
                      style={[
                        styles.difficultyDot,
                        { backgroundColor: DIFFICULTY_COLORS[program.difficulty] },
                      ]}
                    />
                    <Text style={styles.difficultyText}>{program.difficulty}</Text>
                  </View>
                  {isActive && (
                    <View style={styles.activePill}>
                      <Text style={styles.activePillText}>Active</Text>
                    </View>
                  )}
                </View>

                {/* Name + description */}
                <Text style={styles.programName}>{program.name}</Text>
                <Text style={styles.programDesc} numberOfLines={2}>
                  {program.description}
                </Text>

                {/* Stats row */}
                <View style={styles.statsRow}>
                  <StatChip icon="calendar-outline" label={`${program.daysPerWeek} days/week`} />
                  <StatChip icon="trophy-outline" label={GOAL_LABELS[program.goal]} />
                  <StatChip icon="layers-outline" label={`${program.schedule.length} days`} />
                </View>
              </Card>
            </TouchableOpacity>
          );
        })}

        <View style={styles.bottomPad} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatChip({ icon, label }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string }) {
  return (
    <View style={styles.chip}>
      <Ionicons name={icon} size={12} color={Colors.textSecondary} />
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { padding: 20 },

  screenTitle: { fontSize: 32, fontWeight: '700', color: Colors.text, marginBottom: 20 },

  activeBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.primary,
    marginBottom: 24,
  },
  activeBannerLeft: {},
  activeLabel: { fontSize: 11, color: Colors.primary, fontWeight: '600', marginBottom: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  activeName: { fontSize: 17, fontWeight: '700', color: Colors.text },
  stopBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stopText: { color: Colors.error, fontSize: 13, fontWeight: '600' },

  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },

  programCard: { marginBottom: 12 },
  programCardActive: { borderWidth: 1, borderColor: Colors.primary },

  programTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  programMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  difficultyDot: { width: 7, height: 7, borderRadius: 4 },
  difficultyText: { fontSize: 12, color: Colors.textSecondary, textTransform: 'capitalize', fontWeight: '500' },
  activePill: {
    backgroundColor: Colors.primaryMuted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  activePillText: { color: Colors.primary, fontSize: 11, fontWeight: '600' },

  programName: { fontSize: 20, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  programDesc: { fontSize: 13, color: Colors.textSecondary, lineHeight: 19, marginBottom: 14 },

  statsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  chipText: { fontSize: 11, color: Colors.textSecondary, fontWeight: '500' },

  bottomPad: { height: 20 },
});
