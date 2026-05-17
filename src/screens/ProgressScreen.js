import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, SafeAreaView, ScrollView
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { LineChart } from 'react-native-gifted-charts';
import { colors } from '../constants/colors';
import { getAllPRs, getAllExercises, getProgressForExercise } from '../db/queries';
import { estimate1RM } from '../utils/prDetection';
import { displayWeight } from '../utils/units';

export default function ProgressScreen() {
  const navigation = useNavigation();
  const [prs, setPRs] = useState([]);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [exercises, setExercises] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  async function loadData() {
    const prData = await getAllPRs();
    setPRs(prData);
    const exData = await getAllExercises();
    setExercises(exData);
  }

  async function handleSelectExercise(exercise) {
    setSelectedExercise(exercise);
    const sets = await getProgressForExercise(exercise.id, 20);
    const data = sets
      .reverse()
      .map(s => ({
        value: Math.round(estimate1RM(s.weight_kg, s.reps)),
        label: new Date(s.started_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      }));
    setChartData(data);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Progress</Text>

        {/* Exercise picker for chart */}
        <Text style={styles.sectionLabel}>ESTIMATED 1RM OVER TIME</Text>
        <FlatList
          data={exercises}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.exercisePicker}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.chip, selectedExercise?.id === item.id && styles.chipActive]}
              onPress={() => handleSelectExercise(item)}
            >
              <Text style={[styles.chipText, selectedExercise?.id === item.id && styles.chipTextActive]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          )}
        />

        {chartData.length > 1 ? (
          <View style={styles.chartContainer}>
            <LineChart
              data={chartData}
              width={320}
              height={180}
              color={colors.accent}
              thickness={2}
              dataPointsColor={colors.accent}
              startFillColor={`${colors.accent}44`}
              endFillColor={`${colors.accent}00`}
              areaChart
              curved
              yAxisTextStyle={{ color: colors.textSecondary, fontSize: 11 }}
              xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
              backgroundColor={colors.surface}
              rulesColor={colors.border}
              hideRules={false}
              noOfSections={4}
            />
            <Text style={styles.chartLabel}>{selectedExercise?.name} — Est. 1RM (kg)</Text>
          </View>
        ) : selectedExercise ? (
          <View style={styles.noData}>
            <Text style={styles.noDataText}>Not enough data yet.</Text>
            <Text style={styles.noDataSub}>Log at least 2 sessions with this exercise.</Text>
          </View>
        ) : null}

        {/* PRs list */}
        <Text style={[styles.sectionLabel, { marginTop: 24 }]}>PERSONAL RECORDS</Text>
        {prs.length === 0 ? (
          <View style={styles.noData}>
            <Text style={styles.noDataText}>No PRs yet.</Text>
            <Text style={styles.noDataSub}>Log sets to start tracking records.</Text>
          </View>
        ) : (
          prs.map(pr => (
            <View key={pr.id} style={styles.prCard}>
              <View>
                <Text style={styles.prName}>{pr.exercise_name}</Text>
                <Text style={styles.prDate}>
                  {new Date(pr.achieved_at).toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'short', year: 'numeric'
                  })}
                </Text>
              </View>
              <View style={styles.prRight}>
                <Text style={styles.prWeight}>{displayWeight(pr.weight_kg)} × {pr.reps}</Text>
                {pr.estimated_1rm && (
                  <Text style={styles.prEst}>~{Math.round(pr.estimated_1rm)} kg 1RM</Text>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, paddingBottom: 40 },
  title: { color: colors.textPrimary, fontSize: 28, fontWeight: '700', marginBottom: 20 },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 12,
  },
  exercisePicker: { marginBottom: 16, flexGrow: 0 },
  chip: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    height: 36,
  },
  chipActive: { backgroundColor: colors.accent },
  chipText: { color: colors.textSecondary, fontSize: 13, fontWeight: '500' },
  chipTextActive: { color: '#fff' },
  chartContainer: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 8,
    alignItems: 'center',
  },
  chartLabel: { color: colors.textSecondary, fontSize: 12, marginTop: 8 },
  noData: { alignItems: 'center', paddingVertical: 24 },
  noDataText: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  noDataSub: { color: colors.textSecondary, fontSize: 13, marginTop: 4 },
  prCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  prName: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  prDate: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  prRight: { alignItems: 'flex-end' },
  prWeight: { color: colors.textPrimary, fontSize: 15, fontWeight: '700' },
  prEst: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
});
