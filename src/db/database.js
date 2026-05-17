import * as SQLite from 'expo-sqlite';

let db;

export function getDatabase() {
  if (!db) {
    db = SQLite.openDatabaseSync('drovik.db');
  }
  return db;
}

export async function initDatabase() {
  const database = getDatabase();

  await database.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS exercises (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      primary_muscle TEXT NOT NULL,
      secondary_muscles TEXT,
      equipment TEXT,
      youtube_query TEXT,
      instructions TEXT,
      is_system INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      last_used_at TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      synced_at TEXT
    );

    CREATE TABLE IF NOT EXISTS template_exercises (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
      exercise_id TEXT NOT NULL REFERENCES exercises(id),
      position INTEGER NOT NULL,
      target_sets INTEGER,
      target_reps_min INTEGER,
      target_reps_max INTEGER
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      template_id TEXT REFERENCES templates(id) ON DELETE SET NULL,
      name TEXT,
      started_at TEXT NOT NULL,
      finished_at TEXT,
      duration_secs INTEGER,
      total_volume_kg REAL,
      notes TEXT,
      synced_at TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS logged_sets (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
      exercise_id TEXT NOT NULL REFERENCES exercises(id),
      set_number INTEGER NOT NULL,
      weight_kg REAL,
      reps INTEGER,
      rpe REAL,
      logged_at TEXT NOT NULL,
      synced_at TEXT
    );

    CREATE TABLE IF NOT EXISTS personal_records (
      id TEXT PRIMARY KEY,
      exercise_id TEXT NOT NULL REFERENCES exercises(id),
      session_id TEXT REFERENCES sessions(id) ON DELETE SET NULL,
      weight_kg REAL NOT NULL,
      reps INTEGER NOT NULL,
      estimated_1rm REAL,
      achieved_at TEXT NOT NULL,
      synced_at TEXT
    );
  `);

  await seedExercisesIfEmpty(database);
  console.log('Database initialised.');
}

async function seedExercisesIfEmpty(database) {
  const { exerciseSeedData } = require('../constants/exerciseData');
  const result = await database.getFirstAsync('SELECT COUNT(*) as count FROM exercises');
  if (result.count === 0) {
    for (const exercise of exerciseSeedData) {
      await database.runAsync(
        `INSERT INTO exercises (id, name, primary_muscle, equipment, youtube_query, instructions, is_system)
         VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [exercise.id, exercise.name, exercise.primary_muscle,
         exercise.equipment, exercise.youtube_query, exercise.instructions]
      );
    }
    console.log(`Seeded ${exerciseSeedData.length} exercises.`);
  }
}
