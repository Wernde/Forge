import { Program } from '@/types';

export const PROGRAMS: Program[] = [
  {
    id: 'starting-strength',
    name: 'Starting Strength',
    description:
      'The gold-standard beginner barbell program. Linear progression on Squat, Press, and Deadlift three days a week.',
    difficulty: 'beginner',
    daysPerWeek: 3,
    goal: 'strength',
    schedule: [
      {
        id: 'ss-a',
        name: 'Workout A',
        exercises: [
          { exerciseId: 'squat', sets: 3, reps: '5', restSeconds: 180 },
          { exerciseId: 'bench-press', sets: 3, reps: '5', restSeconds: 180 },
          { exerciseId: 'deadlift', sets: 1, reps: '5', restSeconds: 300 },
        ],
      },
      {
        id: 'ss-b',
        name: 'Workout B',
        exercises: [
          { exerciseId: 'squat', sets: 3, reps: '5', restSeconds: 180 },
          { exerciseId: 'overhead-press', sets: 3, reps: '5', restSeconds: 180 },
          { exerciseId: 'deadlift', sets: 1, reps: '5', restSeconds: 300 },
        ],
      },
    ],
  },
  {
    id: 'ppl',
    name: 'Push / Pull / Legs',
    description:
      'A 6-day hypertrophy split hitting each muscle group twice per week. Great for intermediate lifters wanting size and strength.',
    difficulty: 'intermediate',
    daysPerWeek: 6,
    goal: 'hypertrophy',
    schedule: [
      {
        id: 'ppl-push',
        name: 'Push',
        exercises: [
          { exerciseId: 'bench-press', sets: 4, reps: '6-8', restSeconds: 150 },
          { exerciseId: 'incline-bench', sets: 3, reps: '8-12', restSeconds: 120 },
          { exerciseId: 'overhead-press', sets: 3, reps: '8-12', restSeconds: 120 },
          { exerciseId: 'lateral-raise', sets: 4, reps: '15-20', restSeconds: 60 },
          { exerciseId: 'cable-pushdown', sets: 3, reps: '10-15', restSeconds: 60 },
          { exerciseId: 'skull-crusher', sets: 3, reps: '10-15', restSeconds: 60 },
        ],
      },
      {
        id: 'ppl-pull',
        name: 'Pull',
        exercises: [
          { exerciseId: 'deadlift', sets: 3, reps: '5', restSeconds: 240 },
          { exerciseId: 'pull-up', sets: 4, reps: '6-10', restSeconds: 150 },
          { exerciseId: 'barbell-row', sets: 3, reps: '8-12', restSeconds: 120 },
          { exerciseId: 'seated-cable-row', sets: 3, reps: '10-15', restSeconds: 90 },
          { exerciseId: 'face-pull', sets: 3, reps: '15-20', restSeconds: 60 },
          { exerciseId: 'barbell-curl', sets: 3, reps: '10-15', restSeconds: 60 },
          { exerciseId: 'hammer-curl', sets: 3, reps: '10-15', restSeconds: 60 },
        ],
      },
      {
        id: 'ppl-legs',
        name: 'Legs',
        exercises: [
          { exerciseId: 'squat', sets: 4, reps: '6-8', restSeconds: 180 },
          { exerciseId: 'romanian-deadlift', sets: 3, reps: '8-12', restSeconds: 120 },
          { exerciseId: 'leg-press', sets: 3, reps: '10-15', restSeconds: 90 },
          { exerciseId: 'leg-curl', sets: 3, reps: '10-15', restSeconds: 90 },
          { exerciseId: 'calf-raise', sets: 5, reps: '15-20', restSeconds: 60 },
        ],
      },
    ],
  },
  {
    id: 'upper-lower',
    name: 'Upper / Lower Split',
    description:
      'A balanced 4-day program alternating upper and lower body sessions. Excellent for strength and hypertrophy.',
    difficulty: 'beginner',
    daysPerWeek: 4,
    goal: 'general',
    schedule: [
      {
        id: 'ul-upper-a',
        name: 'Upper A',
        exercises: [
          { exerciseId: 'bench-press', sets: 4, reps: '4-6', restSeconds: 180 },
          { exerciseId: 'barbell-row', sets: 4, reps: '4-6', restSeconds: 180 },
          { exerciseId: 'overhead-press', sets: 3, reps: '8-10', restSeconds: 120 },
          { exerciseId: 'lat-pulldown', sets: 3, reps: '8-10', restSeconds: 120 },
          { exerciseId: 'barbell-curl', sets: 3, reps: '10-15', restSeconds: 60 },
          { exerciseId: 'tricep-dip', sets: 3, reps: '10-15', restSeconds: 60 },
        ],
      },
      {
        id: 'ul-lower-a',
        name: 'Lower A',
        exercises: [
          { exerciseId: 'squat', sets: 4, reps: '4-6', restSeconds: 240 },
          { exerciseId: 'romanian-deadlift', sets: 4, reps: '6-8', restSeconds: 180 },
          { exerciseId: 'leg-press', sets: 3, reps: '10-15', restSeconds: 90 },
          { exerciseId: 'leg-curl', sets: 3, reps: '10-15', restSeconds: 90 },
          { exerciseId: 'calf-raise', sets: 4, reps: '15-20', restSeconds: 60 },
        ],
      },
      {
        id: 'ul-upper-b',
        name: 'Upper B',
        exercises: [
          { exerciseId: 'incline-bench', sets: 4, reps: '8-12', restSeconds: 120 },
          { exerciseId: 'db-row', sets: 4, reps: '8-12', restSeconds: 120 },
          { exerciseId: 'arnold-press', sets: 3, reps: '10-12', restSeconds: 120 },
          { exerciseId: 'pull-up', sets: 3, reps: '6-10', restSeconds: 120 },
          { exerciseId: 'hammer-curl', sets: 3, reps: '10-15', restSeconds: 60 },
          { exerciseId: 'skull-crusher', sets: 3, reps: '10-15', restSeconds: 60 },
        ],
      },
      {
        id: 'ul-lower-b',
        name: 'Lower B',
        exercises: [
          { exerciseId: 'deadlift', sets: 3, reps: '4-6', restSeconds: 300 },
          { exerciseId: 'bulgarian-split-squat', sets: 3, reps: '8-12', restSeconds: 120 },
          { exerciseId: 'leg-extension', sets: 3, reps: '12-15', restSeconds: 60 },
          { exerciseId: 'hip-thrust', sets: 4, reps: '10-15', restSeconds: 90 },
          { exerciseId: 'calf-raise', sets: 4, reps: '15-20', restSeconds: 60 },
        ],
      },
    ],
  },
  {
    id: '531-beginners',
    name: '5/3/1 for Beginners',
    description:
      "Jim Wendler's time-tested strength program built around four main lifts with three-week wave loading. Add accessory work as you progress.",
    difficulty: 'intermediate',
    daysPerWeek: 3,
    goal: 'strength',
    schedule: [
      {
        id: '531-day1',
        name: 'Day 1 — Squat & OHP',
        exercises: [
          { exerciseId: 'squat', sets: 3, reps: '5/3/1', restSeconds: 240, notes: 'Work up to a top set, hit AMRAP on last set' },
          { exerciseId: 'overhead-press', sets: 3, reps: '5/3/1', restSeconds: 180 },
          { exerciseId: 'pull-up', sets: 5, reps: '10', restSeconds: 90 },
          { exerciseId: 'hanging-leg-raise', sets: 5, reps: '15', restSeconds: 60 },
        ],
      },
      {
        id: '531-day2',
        name: 'Day 2 — Deadlift & Bench',
        exercises: [
          { exerciseId: 'deadlift', sets: 3, reps: '5/3/1', restSeconds: 300, notes: 'Work up to a top set, hit AMRAP on last set' },
          { exerciseId: 'bench-press', sets: 3, reps: '5/3/1', restSeconds: 180 },
          { exerciseId: 'db-row', sets: 5, reps: '10', restSeconds: 90 },
          { exerciseId: 'push-up', sets: 5, reps: '15', restSeconds: 60 },
        ],
      },
      {
        id: '531-day3',
        name: 'Day 3 — Squat & Bench',
        exercises: [
          { exerciseId: 'squat', sets: 5, reps: '5', restSeconds: 180, notes: 'Lighter intensity day' },
          { exerciseId: 'bench-press', sets: 5, reps: '5', restSeconds: 180 },
          { exerciseId: 'barbell-row', sets: 5, reps: '10', restSeconds: 90 },
          { exerciseId: 'plank', sets: 3, reps: '60s', restSeconds: 60 },
        ],
      },
    ],
  },
];

export const PROGRAM_MAP = Object.fromEntries(
  PROGRAMS.map((p) => [p.id, p])
) as Record<string, Program>;
