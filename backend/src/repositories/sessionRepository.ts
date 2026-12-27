import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { db } from '../db';

// The user's running session, with how long it has been running, or undefined.
export async function findActiveSession(userId: number) {
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT id, TIMESTAMPDIFF(SECOND, started_at, UTC_TIMESTAMP()) AS seconds_running
     FROM sessions WHERE user_id = ? AND ended_at IS NULL`,
    [userId],
  );
  const row = rows[0];
  return row && { id: Number(row.id), secondsRunning: Number(row.seconds_running) };
}

export async function createSession(userId: number) {
  const [result] = await db.execute<ResultSetHeader>('INSERT INTO sessions (user_id) VALUES (?)', [
    userId,
  ]);
  return result.insertId;
}

// Ends a session and saves the gems it earned. Returns false if it had already
// ended, so two requests at once cannot pay for the same session twice.
export async function endSession(id: number, gemsEarned: number) {
  const [result] = await db.execute<ResultSetHeader>(
    'UPDATE sessions SET ended_at = UTC_TIMESTAMP(), gems_earned = ? WHERE id = ? AND ended_at IS NULL',
    [gemsEarned, id],
  );
  return result.affectedRows === 1;
}

// The balance is not stored anywhere. It is added up from the sessions, so it
// can never disagree with them.
export async function getBalance(userId: number) {
  const [rows] = await db.execute<RowDataPacket[]>(
    'SELECT COALESCE(SUM(gems_earned), 0) AS balance FROM sessions WHERE user_id = ?',
    [userId],
  );
  return Number(rows[0]?.balance);
}
