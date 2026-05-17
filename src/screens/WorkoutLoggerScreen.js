import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView, Alert
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../constants/colors';
import ExerciseBlock from '../components/ExerciseBlock';
import RestTimer from '../components/RestTimer';
import { createSession, finishSession, logSet, getTemplateWithExercises } from '../db/queries';

const CURRENT_SESSION_KEY = 'drovik_current_session';

export default function WorkoutLoggerScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { templateId } = route.params || {};

  const [sessionId, setSessionId] = useState(null);
  const [sessionName, setSessionName] = useState('Quick Workout');
  const [exercises, setExercises] = useState([]);
  const [sets, setSets] = useState({});
  const [restTimerActive, setRestTimerActive] = useState(false);
  const [restTimerDuration] = useState(90);
  const startTimeRef = useRef(new Date());
  const elapsedInterval = useRef(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    initSession();
    elapsedInterval.current = setInterval(() => {
      setElapsed(Math.floor((new Date() - startTimeRef.current) / 1000));
    }, 1000);
    return () => clearInterval(elapsedInterval.current);
  }, []);

  async function initSession() {
    const saved = await AsyncStorage.getItem(CURRENT_SESSION_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      setSessionId(parsed.sessionId);
      setSets(parsed.sets);
      setExercises(parsed.exercises);
      setSessionName(parsed.sessionName);
      return;
    }

    const id = await createSession(templateId, sessionName);
    setSessionId(id);

    if (templateId) {
      const template = await getTemplateWithExercises(templateId);
      setSessionName(template.name);
      setExercises(template.exercises);
      const initialSets = {};
      template.exercises.forEach(ex => {
        initialSets[ex.exercise_id] = [{ weight: '', reps: '', logged: false }];
      });
      setSets(initialSets);
    }
  }

  useEffect(() => {
    if (!sessionId) return;
    AsyncStorage.setItem(CURRENT_SESSION_KEY, JSON.stringify({
      sessionId, sets, exercises, sessionName
    }));
  }, [sets, exercises]);

  async function handleLogSet(exerciseId, setIndex) {
    const setData = sets[exerciseId][setIndex];
    const weightKg = parseFloat(setData.weight) || 0;
    const reps = parseInt(setData.reps) || 0;

    await logSet(sessionId, exerciseId, setIndex + 1, weightKg, reps);

    setSets(prev => {
      const exerciseSets = [...(prev[exerciseId] || [])];
      exerciseSets[setIndex] = { ...exerciseSets[setIndex], logged: true };
      if (setIndex === exerciseSets.length - 1) {
        exerciseSets.push({ weight: setData.weight, reps: '', logged: false });
      }
      return { ...prev, [exerciseId]: exerciseSets };
    });

    setRestTimerActive(true);
  }

  function handleSetChange(exerciseId, setIndex, field, value) {
    setSets(prev => {
      const exerciseSets = [...(prev[exerciseId] || [])];
      // Grow array when adding a new set row
      while (exerciseSets.length <= setIndex) {
        exerciseSets.push({ weight: '', reps: '', logged: false });
      }
      exerciseSets[setIndex] = { ...exerciseSets[setIndex], [field]: value };
      return { ...prev, [exerciseId]: exerciseSets };
    });
  }

  function handleAddExercise() {
    navigation.navigate('ExerciseLibrary', {
      pickerMode: true,
      onSelect: (exercise) => {
        setExercises(prev => [...prev, { ...exercise, exercise_id: exercise.id }]);
        setSets(prev => ({
          ...prev,
          [exercise.id]: [{ weight: '', reps: '', logged: false }],
        }));
      },
    });
  }

  async function handleFinish() {
    Alert.alert('Finish Workout?', 'Save your session and see the summary.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Finish',
        style: 'default',
        onPress: async () => {
          const totalVolume = Object.values(sets).reduce((total, exSets) => {
            return total + exSets.reduce((sum, s) => {
              return s.logged ? sum + (parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0) : sum;
            }, 0);
          }, 0);

          await finishSession(sessionId, totalVolume);
          await AsyncStorage.removeItem(CURRENT_SESSION_KEY);
          navigation.replace('WorkoutSummary', { sessionId });
        }
      }
    ]);
  }

  function formatElapsed(secs) {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    const mm = String(m).padStart(2, '0');
    const ss = String(s).padStart(2, '0');
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleFinish}>
          <Text style={styles.finishBtn}>Finish</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.sessionName}>{sessionName}</Text>
          <Text style={styles.elapsed}>{formatElapsed(elapsed)}</Text>
        </View>
        <TouchableOpacity onPress={handleAddExercise}>
          <Text style={styles.addBtn}>+ Exercise</Text>
        </TouchableOpacity>
      </View>

      <RestTimer
        active={restTimerActive}
        duration={restTimerDuration}
        onComplete={() => setRestTimerActive(false)}
        onSkip={() => setRestTimerActive(false)}
      />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {exercises.map(exercise => (
          <ExerciseBlock
            key={exercise.exercise_id || exercise.id}
            exercise={exercise}
            sets={sets[exercise.exercise_id || exercise.id] || [{ weight: '', reps: '', logged: false }]}
            sessionId={sessionId}
            onLogSet={(setIndex) => handleLogSet(exercise.exercise_id || exercise.id, setIndex)}
            onSetChange={(setIndex, field, value) =>
              handleSetChange(exercise.exercise_id || exercise.id, setIndex, field, value)
            }
          />
        ))}

        {exercises.length === 0 && (
          <View style={styles.emptyExercises}>
            <Text style={styles.emptyText}>No exercises yet.</Text>
            <Text style={styles.emptySubtext}>Tap + Exercise to add one.</Text>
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
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  finishBtn: { color: colors.accent, fontSize: 17, fontWeight: '600' },
  addBtn: { color: colors.accent, fontSize: 15, fontWeight: '600' },
  headerCenter: { alignItems: 'center' },
  sessionName: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  elapsed: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  scroll: { padding: 16, paddingBottom: 40 },
  emptyExercises: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: colors.textPrimary, fontSize: 17, fontWeight: '600' },
  emptySubtext: { color: colors.textSecondary, fontSize: 14, marginTop: 6 },
});
