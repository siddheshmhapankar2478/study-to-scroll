import { db } from '../db';

export async function saveRefreshToken(userId: number, tokenHash: string, daysValid: number) {
  await db.execute(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL ? DAY)',
    [userId, tokenHash, daysValid],
  );
}
