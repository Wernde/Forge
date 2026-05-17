import { getDatabase } from '../db/database';
import { generateUUID } from './uuid';

// Epley 1RM formula
export function estimate1RM(weightKg, reps) {
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

export async function detectPR(exerciseId, weightKg, reps, sessionId) {
  const db = getDatabase();

  const currentPR = await db.getFirstAsync(
    `SELECT * FROM personal_records WHERE exercise_id = ?
     ORDER BY weight_kg DESC, reps DESC LIMIT 1`,
    [exerciseId]
  );

  const newEstimated1RM = estimate1RM(weightKg, reps);
  const currentEstimated1RM = currentPR
    ? estimate1RM(currentPR.weight_kg, currentPR.reps)
    : 0;

  if (newEstimated1RM > currentEstimated1RM) {
    await db.runAsync(
      `INSERT INTO personal_records
       (id, exercise_id, session_id, weight_kg, reps, estimated_1rm, achieved_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        generateUUID(), exerciseId, sessionId,
        weightKg, reps, newEstimated1RM,
        new Date().toISOString()
      ]
    );
    return true;
  }
  return false;
}
