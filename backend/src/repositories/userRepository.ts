import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { db } from '../db';

export type UserRow = { id: number; email: string; passwordHash: string };

// Saves a new user and returns its id, or undefined when the email already has an account.
export async function createUser(email: string, passwordHash: string) {
  try {
    const [result] = await db.execute<ResultSetHeader>(
      'INSERT INTO users (email, password_hash) VALUES (?, ?)',
      [email, passwordHash],
    );
    return result.insertId;
  } catch (error) {
    if ((error as { code?: string }).code === 'ER_DUP_ENTRY') return undefined;
    throw error;
  }
}

export async function findUserByEmail(email: string): Promise<UserRow | undefined> {
  const [rows] = await db.execute<RowDataPacket[]>(
    'SELECT id, email, password_hash FROM users WHERE email = ?',
    [email],
  );
  const row = rows[0];
  return row && { id: row.id, email: row.email, passwordHash: row.password_hash };
}

export async function findUserById(id: number) {
  const [rows] = await db.execute<RowDataPacket[]>('SELECT id, email FROM users WHERE id = ?', [
    id,
  ]);
  const row = rows[0];
  return row && { id: Number(row.id), email: row.email as string };
}
