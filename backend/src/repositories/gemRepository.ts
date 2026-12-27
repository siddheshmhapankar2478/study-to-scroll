import type { RowDataPacket } from 'mysql2';
import type { Pool, PoolConnection } from 'mysql2/promise';
import { db } from '../db';

// The balance is not stored anywhere. It is the gems earned in sessions minus
// the gems spent on unlocks, so it can never disagree with them.
export async function getBalance(userId: number, connection: Pool | PoolConnection = db) {
  const [rows] = await connection.execute<RowDataPacket[]>(
    `SELECT
       (SELECT COALESCE(SUM(gems_earned), 0) FROM sessions WHERE user_id = ?) -
       (SELECT COALESCE(SUM(gems_spent), 0) FROM unlocks WHERE user_id = ?) AS balance`,
    [userId, userId],
  );
  return Number(rows[0]?.balance);
}

// Spends gems to unlock an app. Returns false, and spends nothing, if the user
// does not have enough.
export async function spendGems(userId: number, packageName: string, gems: number) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    // Holds the user's row until the commit. A second spend at the same moment
    // waits here, so both cannot be paid from the same gems.
    await connection.execute('SELECT id FROM users WHERE id = ? FOR UPDATE', [userId]);

    const hasEnough = (await getBalance(userId, connection)) >= gems;
    if (hasEnough) {
      await connection.execute(
        'INSERT INTO unlocks (user_id, package_name, gems_spent) VALUES (?, ?, ?)',
        [userId, packageName, gems],
      );
    }
    await connection.commit();
    return hasEnough;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
