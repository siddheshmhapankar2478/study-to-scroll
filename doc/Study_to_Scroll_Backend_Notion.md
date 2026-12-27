# Study to Scroll — Backend Documentation

**Date:** 27 December 2026  
**Status:** Planned design — only project setup and `GET /health` exist today.

---

## 1. What the Backend Does

The backend decides everything about time and gems. The app only reports what the user did; the server calculates the result. This stops users from creating gems by changing the phone's clock or editing the app.

### Technology

- **Node.js** and **Express** — API
- **MySQL** — all data

Redis is no longer needed. Login attempts are limited in the API's own memory.

### Rules

| Rule | Value |
|---|---:|
| Focus session | 30 minutes |
| Gems for a session | 30 |
| Gems for the 2nd, 3rd and 4th session in a row | 40 each |
| Gap allowed between sessions in a row | 10 minutes |
| Sessions in one row | 4, then a new row starts at 30 |
| Heartbeat | Every 30 seconds |
| Session fails after silence of | 2 minutes |
| Unlock options | 5, 10 or 15 minutes |
| Cost | 1 gem per minute |
| Login token lifetime | 30 days |

Unlocks run continuously without pausing. Unused minutes are not refunded.

These numbers live in one constants file on the server.

---

## 2. Database

There are **6 tables**. Deleting a user deletes all of their data. All times are stored in UTC.

### 2.1 `users`

| Column | Type | Notes |
|---|---|---|
| `id` | BIGINT, primary key | |
| `email` | VARCHAR(254), unique | Saved in lowercase |
| `password_hash` | VARCHAR(255) | Argon2 hash |
| `created_at` | DATETIME | |

### 2.2 `refresh_tokens` — removed

Not used. A login is one signed token, so nothing is stored for it.

### 2.3 `blocked_apps`

The apps a user chose to lock.

| Column | Type | Notes |
|---|---|---|
| `user_id` | BIGINT → `users.id` | Primary key together with `package_name` |
| `package_name` | VARCHAR(255) | Example: `com.instagram.android` |
| `app_name` | VARCHAR(255) | Example: `Instagram` |

### 2.4 `sessions`

One row per focus session.

| Column | Type | Notes |
|---|---|---|
| `id` | BIGINT, primary key | |
| `user_id` | BIGINT → `users.id` | Only one active session per user |
| `status` | ENUM | `active`, `completed`, `failed` |
| `started_at` | DATETIME | Set by the server |
| `ended_at` | DATETIME, nullable | Set by the server |
| `last_heartbeat_at` | DATETIME | Updated by every heartbeat |
| `position_in_row` | TINYINT | 1 to 4; decides the gems |

### 2.5 `unlocks`

Each time a user buys minutes in an app.

| Column | Type | Notes |
|---|---|---|
| `id` | BIGINT, primary key | |
| `user_id` | BIGINT → `users.id` | |
| `package_name` | VARCHAR(255) | |
| `minutes` | SMALLINT | 5, 10 or 15 |
| `expires_at` | DATETIME | Set to now if starting a session ends it early |

### 2.6 `ledger_entries`

Every gem earned or spent. Rows are only added, never changed. The balance is the sum of `amount`.

| Column | Type | Notes |
|---|---|---|
| `id` | BIGINT, primary key | |
| `user_id` | BIGINT → `users.id` | |
| `type` | ENUM | `session_reward`, `unlock_spend` |
| `amount` | INT | Positive for earning; negative for spending |
| `reference_id` | BIGINT | The session or unlock it came from |
| `created_at` | DATETIME | |

`type` and `reference_id` are unique together, so one session can never pay twice.

---

## 3. API Basics

Every endpoint sends and receives JSON. Times are UTC, such as `2026-12-27T09:30:00.000Z`.

All endpoints need this header, except `/health` and the two `/auth` endpoints:

```http
Authorization: Bearer <token>
```

Every error has the same shape:

```json
{
  "error": {
    "code": "email_taken",
    "message": "This email already has an account"
  }
}
```

| Status | Meaning |
|---|---|
| `400` | Input is wrong |
| `401` | Not logged in, or the token expired |
| `404` | Not found, or it belongs to someone else |
| `409` | Not allowed right now; for example, a session is already active |
| `429` | Too many attempts |
| `500` | Server problem |

---

## 4. API Endpoints

There are **9 endpoints**, plus `/health`.

| Method | Endpoint | What it does | Called from |
|---|---|---|---|
| `POST` | `/auth/register` | Create an account | Sign up |
| `POST` | `/auth/login` | Log in | Log in |
| `GET` | `/me` | Get everything the app needs to draw | App open |
| `PUT` | `/me/blocked-apps` | Save the locked apps | Blocks |
| `DELETE` | `/me` | Delete the account | Profile sheet |
| `POST` | `/sessions` | Start a session | Focus |
| `POST` | `/sessions/:id/heartbeat` | Say the phone is still active | Focus |
| `POST` | `/sessions/:id/end` | End a session; earn gems if it is finished | Focus, lock screen |
| `POST` | `/unlocks` | Spend gems on minutes | Unlock sheet |

---

## 5. Endpoint Details

### 5.1 Authentication

#### `POST /auth/register` and `POST /auth/login`

Request:

```json
{
  "email": "asha@example.com",
  "password": "at least 8 characters"
}
```

Response — `201` for register, `200` for login:

```json
{
  "user": { "id": 1, "email": "asha@example.com" },
  "token": "eyJhbGciOi..."
}
```

**Errors:** `409 email_taken`, `401 invalid_credentials`.

Logging out needs no endpoint: the app deletes its saved token.

### 5.2 Profile

#### `GET /me?timezone=Asia/Kolkata`

One call that returns everything for the Focus and Blocks tabs. The app calls it when it opens and after any error.

```json
{
  "user": { "id": 1, "email": "asha@example.com" },
  "balance": 60,
  "todayFocusMinutes": 60,
  "blockedApps": [
    { "packageName": "com.instagram.android", "appName": "Instagram" }
  ],
  "session": null,
  "unlocks": [
    {
      "packageName": "com.instagram.android",
      "expiresAt": "2026-12-27T10:45:00.000Z"
    }
  ],
  "row": {
    "nextPosition": 3,
    "nextGems": 40,
    "nextSessionBefore": "2026-12-27T10:40:00.000Z"
  },
  "serverTime": "2026-12-27T10:35:00.000Z"
}
```

- `session` is `null`, or the same object `POST /sessions` returns.
- `unlocks` lists only unlocks still running.
- `timezone` decides where “today” starts.

#### `PUT /me/blocked-apps`

Replaces the whole list. An empty list is allowed.

```json
{
  "apps": [
    { "packageName": "com.instagram.android", "appName": "Instagram" }
  ]
}
```

Returns `200` with the saved list as `blockedApps`.

#### `DELETE /me`

Deletes everything about the user and returns `204`.

### 5.3 Sessions

> **Built so far — the simple version.** It differs from the plan below:
> - `GET /me` returns `user`, `balance`, `session` and `rules` (session minutes and gems per session).
> - `POST /sessions` starts a session and returns `{ id, secondsLeft, gemsToEarn }`.
> - `POST /sessions/end` (no id) ends the running session: 30 gems if the full 30 minutes passed, 0 if not.
> - No heartbeat, no rows of sessions, no bonus gems. The balance is the sum of gems earned.
> - `SESSION_MINUTES=1` in `.env` shortens sessions for testing by hand.

#### `POST /sessions`

No request body. Returns `201`. Also ends any running unlock.

```json
{
  "session": {
    "id": 42,
    "status": "active",
    "startedAt": "2026-12-27T10:00:00.000Z",
    "endsAt": "2026-12-27T10:30:00.000Z",
    "positionInRow": 2,
    "gemsToEarn": 40
  },
  "serverTime": "2026-12-27T10:00:00.000Z"
}
```

**Error:** `409 session_already_active`.

#### `POST /sessions/:id/heartbeat`

No request body. Returns `200`:

```json
{ "secondsLeft": 1230 }
```

**Error:** `409 session_not_active`. If more than 2 minutes passed since the last heartbeat, the server marks the session `failed` and returns this error.

#### `POST /sessions/:id/end`

No request body. The server decides the result:

- 30 minutes have passed → `completed`, gems are added.
- Otherwise → `failed`, no gems.

The app calls it when the timer reaches zero, when the user ends early, and when the user taps **Use app anyway**.

```json
{
  "session": { "id": 42, "status": "completed", "positionInRow": 2 },
  "gemsEarned": 40,
  "balance": 70,
  "nextSessionBefore": "2026-12-27T10:40:00.000Z"
}
```

For a failed session, `gemsEarned` is `0` and `nextSessionBefore` is `null`.

Calling it again for the same session returns the same result and pays nothing extra.

### 5.4 Unlocks

> **Built so far — the simple version.** `POST /unlocks` takes `{ "packageName": "com.instagram.android" }`, spends 10 gems and returns `{ "minutes": 10, "balance": 20 }`.
> - One option only: 10 minutes for 10 gems.
> - Errors: `409 not_enough_gems`, and `409 session_active` during a focus session.
> - The balance is gems earned minus gems spent. The server only takes the gems; the phone keeps the app open until the minutes run out.

#### `POST /unlocks`

The app never sends a gem amount.

```json
{
  "packageName": "com.instagram.android",
  "minutes": 10
}
```

Returns `201`:

```json
{
  "unlock": {
    "packageName": "com.instagram.android",
    "expiresAt": "2026-12-27T10:45:00.000Z"
  },
  "balance": 50,
  "serverTime": "2026-12-27T10:35:00.000Z"
}
```

**Errors**
- `409 not_enough_gems`
- `409 session_active`
- `409 already_unlocked`
- `400` if the app is not locked or the minutes are not 5, 10 or 15.

---

## 6. How the Main Flows Work

### 6.1 Staying Logged In

1. Login returns one token that lasts 30 days.
2. The app keeps it in encrypted storage and sends it with every request.
3. Logging out deletes it from the phone. After 30 days the server answers `401` and the user logs in again.

This is the simple version. The server cannot cancel a token early; short-lived tokens with a refresh token would add that.

### 6.2 Earning Gems

1. The app calls `POST /sessions`. The server saves the start time and the position in the row.
2. The app sends a heartbeat every 30 seconds. Each one updates `last_heartbeat_at`.
3. After 30 minutes, the app calls `POST /sessions/:id/end`.
4. The server checks that 30 minutes really passed, marks the session `completed` and adds the gems, all in one database transaction.

| Status | When | Gems | Row |
|---|---|---:|---|
| `completed` | 30 minutes passed with no silence over 2 minutes | 30 or 40 | Continues |
| `failed` | Ended early, opened a locked app, or silent for over 2 minutes | 0 | Breaks |

If a phone goes silent and never calls again, the session is marked `failed` the next time the user calls `GET /me` or `POST /sessions`. No background job is needed.

### 6.3 Spending Gems

1. The app calls `POST /unlocks` with the app and the minutes.
2. The server locks the user's row, so two taps are handled one after another.
3. It calculates the balance. If there are not enough gems, it stops with `not_enough_gems`.
4. It saves the unlock and the negative ledger entry together, or saves neither.

A second tap on the same app gets `already_unlocked`, so the user is never charged twice.

---

## 7. What Was Removed From the Earlier Plan

| Removed | Now |
|---|---|
| `GET /config` and the `config` table | Constants on the server; the server sends `gemsToEarn` and `endsAt` |
| `GET /wallet`, `GET /stats/today`, `GET /sessions/active`, `GET /unlocks/active` | All inside `GET /me` |
| `/complete` and `/abandon` | One `/end`; the server decides |
| `session_heartbeats` table | `last_heartbeat_at` on the session |
| `POST /usage` and the `daily_usage` table | Removed |
| `Idempotency-Key` header | Not needed; `/end` is safe to repeat and a repeated unlock is rejected |
| Redis | Removed |
| `abandoned` status | Merged into `failed` |
| Transaction history | Not shown in the app; the ledger still records everything |

---

## 8. Open Questions

- Which free hosting provider will run the API and MySQL?
- Removing a locked app is instant, so a user can remove Instagram and open it for free. When should removal get a delay?
- Is dropping the saved daily usage acceptable? It was agreed earlier, to show before-and-after numbers.
