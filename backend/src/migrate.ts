import { db } from './db';

// Safe to run again: each table is created only if it is missing.
const tables = [
  `CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP())
  )`,
];

export async function migrate() {
  for (const table of tables) await db.query(table);
}

// Runs when called directly: npm run migrate
if (require.main === module) {
  migrate()
    .then(() => console.log('Database tables are ready'))
    .finally(() => db.end());
}
