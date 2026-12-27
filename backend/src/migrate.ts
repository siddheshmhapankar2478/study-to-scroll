import { db } from './db';

// Safe to run again: each table is created only if it is missing.
const tables = [
  `CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP())
  )`,
  // One row per focus session. It is running while ended_at is empty.
  `CREATE TABLE IF NOT EXISTS sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    started_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
    ended_at DATETIME NULL,
    gems_earned INT NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  )`,
  // One row each time gems are spent to unlock an app.
  `CREATE TABLE IF NOT EXISTS unlocks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    package_name VARCHAR(255) NOT NULL,
    gems_spent INT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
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
