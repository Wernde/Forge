import { getDatabase } from './database';
import { generateUUID } from '../utils/uuid';
import { detectPR } from '../utils/prDetection';

// ─── EXERCISES ───────────────────────────────────────────────────────────────

export async function getAllExercises() {
  const db = getDatabase();
  return await db.getAllAsync('SELECT * FROM exercises ORDER BY name ASC');
}

export async function searchExercises(query) {
  const db = getDatabase();
  return await db.getAllAsync(
    `SELECT * FROM exercises WHERE name LIKE ? ORDER BY name ASC`,
    [`%${query}%`]
  );
}

// ─── TEMPLATES ───────────────────────────────────────────────────────────────

export async function getAllTemplates() {
  const db = getDatabase();
  return await db.getAllAsync(
    'SELECT * FROM templates ORDER BY last_used_at DESC, created_at DESC'
  );
}

export async function getTemplateWithExercises(templateId) {
  const db = getDatabase();
  const template = await db.getFirstAsync(
    'SELECT * FROM templates WHERE id = ?', [templateId]
  );
  const exercises = await db.getAllAsync(
    `SELECT te.*, e.name, e.primary_muscle, e.equipment, e.youtube_query
     FROM template_exercises te
     JOIN exercises e ON te.exercise_id = e.id
     WHERE te.template_id = ?
     ORDER BY te.position ASC`,
    [templateId]
  );
  return { ...template, exercises };
}

export async function createTemplate(name) {
  const db = getDatabase();
  const id = generateUUID();
  await db.runAsync(
    'INSERT INTO templates (id, name) VALUES (?, ?)', [id, name]
  );
  return id;
}

export async function addExerciseToTemplate(templateId, exerciseId, position) {
  const db = getDatabase();
  await db.runAsync(
    `INSERT INTO template_exercises (id, template_id, exercise_id, position, target_sets, target_reps_min, target_reps_max)
     VALUES (?, ?, ?, ?, 3, 8, 12)`,
    [generateUUID(), templateId, exerciseId, position]
  );
}

export async function deleteTemplate(templateId) {
  const db = getDatabase();
  await db.runAsync('DELETE FROM templates WHERE id = ?', [templateId]);
}

export async function updateTemplate(templateId, updates) {
  const db = getDatabase();
  await db.runAsync(
    'UPDATE templates SET name = ?, description = ?, updated_at = datetime(\'now\') WHERE id = ?',
    [updates.name, updates.description ?? null, templateId]
  );
}

// ─── SESSIONS ────────────────────────────────────────────────────────────────

export async function createSession(templateId, name) {
  const db = getDatabase();
  const id = generateUUID();
  await db.runAsync(
    'INSERT INTO sessions (id, template_id, name, started_at) VALUES (?, ?, ?, ?)',
    [id, templateId, name, new Date().toISOString()]
  );
  return id;
}

export async function finishSession(sessionId, totalVolumeKg) {
  const db = getDatabase();
  const now = new Date().toISOString();
  const session = await db.getFirstAsync(
    'SELECT started_at FROM sessions WHERE id = ?', [sessionId]
  );
  const durationSecs = Math.floor(
    (new Date(now) - new Date(session.started_at)) / 1000
  );
  await db.runAsync(
    `UPDATE sessions SET finished_at = ?, duration_secs = ?, total_volume_kg = ?
     WHERE id = ?`,
    [now, durationSecs, totalVolumeKg, sessionId]
  );
}

export async function getRecentSessions(limit = 20) {
  const db = getDatabase();
  return await db.getAllAsync(
    `SELECT * FROM sessions WHERE finished_at IS NOT NULL
     ORDER BY started_at DESC LIMIT ?`,
    [limit]
  );
}

export async function getSessionWithSets(sessionId) {
  const db = getDatabase();
  const session = await db.getFirstAsync(
    'SELECT * FROM sessions WHERE id = ?', [sessionId]
  );
  const sets = await db.getAllAsync(
    `SELECT ls.*, e.name as exercise_name, e.primary_muscle
     FROM logged_sets ls
     JOIN exercises e ON ls.exercise_id = e.id
     WHERE ls.session_id = ?
     ORDER BY e.name, ls.set_number ASC`,
    [sessionId]
  );
  return { ...session, sets };
}

// ─── LOGGED SETS ─────────────────────────────────────────────────────────────

export async function logSet(sessionId, exerciseId, setNumber, weightKg, reps, rpe = null) {
  const db = getDatabase();
  const id = generateUUID();
  await db.runAsync(
    `INSERT INTO logged_sets (id, session_id, exercise_id, set_number, weight_kg, reps, rpe, logged_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, sessionId, exerciseId, setNumber, weightKg, reps, rpe, new Date().toISOString()]
  );

  await detectPR(exerciseId, weightKg, reps, sessionId);

  return id;
}

export async function getLastSessionSets(exerciseId, beforeSessionId) {
  const db = getDatabase();
  return await db.getAllAsync(
    `SELECT ls.* FROM logged_sets ls
     JOIN sessions s ON ls.session_id = s.id
     WHERE ls.exercise_id = ?
       AND s.finished_at IS NOT NULL
       AND ls.session_id != ?
     ORDER BY s.started_at DESC, ls.set_number ASC
     LIMIT 6`,
    [exerciseId, beforeSessionId]
  );
}

// ─── PERSONAL RECORDS ────────────────────────────────────────────────────────

export async function getAllPRs() {
  const db = getDatabase();
  return await db.getAllAsync(
    `SELECT pr.*, e.name as exercise_name
     FROM personal_records pr
     JOIN exercises e ON pr.exercise_id = e.id
     ORDER BY pr.achieved_at DESC`
  );
}

export async function getCurrentPR(exerciseId) {
  const db = getDatabase();
  return await db.getFirstAsync(
    `SELECT * FROM personal_records WHERE exercise_id = ?
     ORDER BY achieved_at DESC LIMIT 1`,
    [exerciseId]
  );
}

export async function getProgressForExercise(exerciseId, limit = 30) {
  const db = getDatabase();
  return await db.getAllAsync(
    `SELECT ls.weight_kg, ls.reps, s.started_at
     FROM logged_sets ls
     JOIN sessions s ON ls.session_id = s.id
     WHERE ls.exercise_id = ? AND s.finished_at IS NOT NULL
     ORDER BY s.started_at DESC
     LIMIT ?`,
    [exerciseId, limit]
  );
}
