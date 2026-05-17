import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WorkoutLog, ExerciseLog, SetLog, ActiveProgram, PersonalRecord } from '@/types';

const STORAGE_KEYS = {
  HISTORY: 'forge_workout_history',
  ACTIVE_PROGRAM: 'forge_active_program',
  PERSONAL_RECORDS: 'forge_personal_records',
  ACTIVE_WORKOUT: 'forge_active_workout',
} as const;

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ── History ────────────────────────────────────────────────────────────────

export function useWorkoutHistory() {
  const [history, setHistory] = useState<WorkoutLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.HISTORY)
      .then((raw) => {
        if (raw) setHistory(JSON.parse(raw));
      })
      .finally(() => setLoading(false));
  }, []);

  const saveWorkout = useCallback(async (log: WorkoutLog) => {
    const updated = [log, ...history];
    setHistory(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
  }, [history]);

  const deleteWorkout = useCallback(async (id: string) => {
    const updated = history.filter((w) => w.id !== id);
    setHistory(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
  }, [history]);

  return { history, loading, saveWorkout, deleteWorkout };
}

// ── Active Workout ──────────────────────────────────────────────────────────

export interface ActiveWorkout {
  id: string;
  name: string;
  startedAt: number;
  exercises: ActiveExercise[];
}

export interface ActiveExercise {
  exerciseId: string;
  sets: ActiveSet[];
}

export interface ActiveSet {
  id: string;
  weight: string;
  reps: string;
  completed: boolean;
}

export function useActiveWorkout() {
  const [workout, setWorkout] = useState<ActiveWorkout | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_WORKOUT).then((raw) => {
      if (raw) setWorkout(JSON.parse(raw));
    });
  }, []);

  const persist = useCallback(async (w: ActiveWorkout | null) => {
    if (w) {
      await AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_WORKOUT, JSON.stringify(w));
    } else {
      await AsyncStorage.removeItem(STORAGE_KEYS.ACTIVE_WORKOUT);
    }
  }, []);

  const startWorkout = useCallback(async (name: string, exerciseIds: string[]) => {
    const w: ActiveWorkout = {
      id: generateId(),
      name,
      startedAt: Date.now(),
      exercises: exerciseIds.map((eid) => ({
        exerciseId: eid,
        sets: [{ id: generateId(), weight: '', reps: '', completed: false }],
      })),
    };
    setWorkout(w);
    await persist(w);
    return w;
  }, [persist]);

  const updateSet = useCallback(async (
    exerciseIdx: number,
    setIdx: number,
    patch: Partial<ActiveSet>,
  ) => {
    setWorkout((prev) => {
      if (!prev) return prev;
      const exercises = prev.exercises.map((ex, ei) => {
        if (ei !== exerciseIdx) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s, si) =>
            si === setIdx ? { ...s, ...patch } : s
          ),
        };
      });
      const next = { ...prev, exercises };
      persist(next);
      return next;
    });
  }, [persist]);

  const addSet = useCallback(async (exerciseIdx: number) => {
    setWorkout((prev) => {
      if (!prev) return prev;
      const exercises = prev.exercises.map((ex, ei) => {
        if (ei !== exerciseIdx) return ex;
        const last = ex.sets[ex.sets.length - 1];
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              id: generateId(),
              weight: last?.weight ?? '',
              reps: last?.reps ?? '',
              completed: false,
            },
          ],
        };
      });
      const next = { ...prev, exercises };
      persist(next);
      return next;
    });
  }, [persist]);

  const addExercise = useCallback(async (exerciseId: string) => {
    setWorkout((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        exercises: [
          ...prev.exercises,
          {
            exerciseId,
            sets: [{ id: generateId(), weight: '', reps: '', completed: false }],
          },
        ],
      };
      persist(next);
      return next;
    });
  }, [persist]);

  const finishWorkout = useCallback(async (): Promise<WorkoutLog | null> => {
    if (!workout) return null;
    const duration = Math.floor((Date.now() - workout.startedAt) / 1000);
    const exercises: ExerciseLog[] = workout.exercises.map((ex) => ({
      exerciseId: ex.exerciseId,
      sets: ex.sets
        .filter((s) => s.completed && s.weight && s.reps)
        .map((s): SetLog => ({
          id: s.id,
          weight: parseFloat(s.weight) || 0,
          reps: parseInt(s.reps, 10) || 0,
          completed: true,
        })),
    }));
    const log: WorkoutLog = {
      id: workout.id,
      date: new Date().toISOString(),
      name: workout.name,
      duration,
      exercises,
    };
    setWorkout(null);
    await persist(null);
    return log;
  }, [workout, persist]);

  const discardWorkout = useCallback(async () => {
    setWorkout(null);
    await persist(null);
  }, [persist]);

  return {
    workout,
    startWorkout,
    updateSet,
    addSet,
    addExercise,
    finishWorkout,
    discardWorkout,
  };
}

// ── Active Program ──────────────────────────────────────────────────────────

export function useActiveProgram() {
  const [activeProgram, setActiveProgram] = useState<ActiveProgram | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_PROGRAM).then((raw) => {
      if (raw) setActiveProgram(JSON.parse(raw));
    });
  }, []);

  const startProgram = useCallback(async (programId: string) => {
    const ap: ActiveProgram = {
      programId,
      startDate: new Date().toISOString(),
      currentDayIndex: 0,
    };
    setActiveProgram(ap);
    await AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAM, JSON.stringify(ap));
  }, []);

  const advanceDay = useCallback(async (totalDays: number) => {
    setActiveProgram((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        currentDayIndex: (prev.currentDayIndex + 1) % totalDays,
      };
      AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAM, JSON.stringify(next));
      return next;
    });
  }, []);

  const stopProgram = useCallback(async () => {
    setActiveProgram(null);
    await AsyncStorage.removeItem(STORAGE_KEYS.ACTIVE_PROGRAM);
  }, []);

  return { activeProgram, startProgram, advanceDay, stopProgram };
}

// ── Personal Records ────────────────────────────────────────────────────────

export function usePersonalRecords() {
  const [records, setRecords] = useState<Record<string, PersonalRecord>>({});

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.PERSONAL_RECORDS).then((raw) => {
      if (raw) setRecords(JSON.parse(raw));
    });
  }, []);

  const updateRecords = useCallback(async (logs: WorkoutLog[]) => {
    const current = { ...records };
    let changed = false;
    for (const workout of logs) {
      for (const ex of workout.exercises) {
        for (const set of ex.sets) {
          const key = ex.exerciseId;
          const existing = current[key];
          if (!existing || set.weight > existing.weight) {
            current[key] = {
              exerciseId: ex.exerciseId,
              weight: set.weight,
              reps: set.reps,
              date: workout.date,
            };
            changed = true;
          }
        }
      }
    }
    if (changed) {
      setRecords(current);
      await AsyncStorage.setItem(STORAGE_KEYS.PERSONAL_RECORDS, JSON.stringify(current));
    }
  }, [records]);

  return { records, updateRecords };
}
