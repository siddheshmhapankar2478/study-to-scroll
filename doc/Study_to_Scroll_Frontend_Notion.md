# Study to Scroll — Frontend Documentation

**Date:** 27 December 2026  
**Author:** Vikas B  
**Platform:** Android (Version 1)  
**Status:** Welcome, Sign up and Log in are built. Everything else is planned.

---

## 1. What the App Provides

Study to Scroll locks the apps that distract a student and lets them earn time in those apps by studying.

- **Lock apps:** Pick any installed app, such as Instagram or YouTube.
- **Focus timer:** A 30-minute timer that keeps running when the app is closed.
- **Gems:** A session earns 30 gems. The 2nd, 3rd and 4th sessions in a row earn 40 each.
- **Unlocks:** Spend gems to open a locked app for 5, 10 or 15 minutes. 1 gem = 1 minute.

### Technology

- **React Native** — screens
- **Redux Toolkit** — app state
- **Kotlin** — small native Android part
- Android only. An internet connection is required.

---

## 2. Screen Map

The layout follows the Regain app: a short setup, then two tabs.

```text
Welcome → Sign up / Log in → Permissions → ┌ Focus  (tab 1, opens first)
                                           └ Blocks (tab 2)
```

There are **5 screens** and **3 bottom sheets**.

| # | Screen | Seen |
|---|---|---|
| 1 | Welcome | Once |
| 2 | Sign up / Log in | Once |
| 3 | Permissions | Once, or again if a permission is removed |
| 4 | Focus | Every day |
| 5 | Blocks | Every day |

| Bottom sheet | Opens from |
|---|---|
| Add App | Blocks |
| Unlock | Blocks, lock screen |
| Profile | Focus (profile circle) |

There is no separate Wallet, Settings, Active Session or Session Result screen. Their content lives on Focus, Blocks and the Profile sheet.

---

## 3. Screens

### 3.1 Welcome — built

**Shows**
- One-line pitch and a picture.
- **Get Started** button.

**API calls:** None.

**Goes to:** Sign up.

### 3.2 Sign Up and Log In — built

**Shows**
- Email and password fields.
- Any error under the fields.
- A link to switch between sign up and log in.

**API calls**
- `POST /auth/register`
- `POST /auth/login`

**Goes to**
- Permissions, if any permission is missing.
- Focus, otherwise.

### 3.3 Permissions — built

One screen that asks for one permission at a time, like Regain.

**Shows**
- A progress bar at the top.
- One short sentence about the current permission and an **Allow** button.
- **Why these permissions?** at the bottom, which opens a sheet listing all of them with a reason each.

**User can**
- Tap Allow, which opens the phone setting. On return, the app checks the permission and moves to the next one.

**API calls:** None.

**Goes to:** Focus, once every permission is allowed.

### 3.4 Focus (tab 1) — simple version built

Built so far: gem balance, the timer ring, Start and End, and a Log out link where the profile circle will go. The session rows, heartbeats and Profile sheet below are not built.

The home screen. It has three states and never navigates away.

**Always shows**
- Profile circle, top left. Opens the Profile sheet.
- Gem balance, top right.
- A large ring in the centre.
- One large button at the bottom.

| State | Ring shows | Card under the ring | Bottom button |
|---|---|---|---|
| Idle | Today's focus minutes, such as `60m` | “Session 2 of 4 — earns 40 gems” | **Start focus timer** |
| Session running | Countdown from `30:00` | “Keep your phone down — 40 gems” | **End session** |
| Session just ended | `+40` gems, or `0` if it failed | “Start the next one within 9:32 to keep your row” | **Start next session** |

**API calls**
- `GET /me` when the app opens.
- `POST /sessions` to start.
- `POST /sessions/:id/heartbeat` every 30 seconds while running.
- `POST /sessions/:id/end` when the timer finishes or the user ends early.

**Special cases**
- **End session** first warns that no gems will be earned.
- If a permission is missing, a warning appears and Start is disabled.
- If an unlock is running, Start asks for confirmation because it ends that unlock.
- If the internet drops, show “Reconnect to keep your session”.

### 3.5 Blocks (tab 2) — simple version built

Built so far: a **Locked apps** screen opened from Focus (not a tab yet). It lists the phone's apps with a switch each and saves the choice on the phone only. The status lines, suggested apps, sheets and `PUT /me/blocked-apps` below are not built.

The list of locked apps, like Regain's Blocks tab.

**Shows**
- Heading **Locked apps** with **+ Add App** on the right.
- One row per locked app: icon, name and a status line.
  - `Locked`
  - `Unlocked · 8m left`
- For a new user: a few suggested apps (Instagram, YouTube, WhatsApp) as dashed rows with an **+ Add** button.

**User can**
- Tap **+ Add App** to open the Add App sheet.
- Tap a row to open the Unlock sheet.

**API calls**
- `PUT /me/blocked-apps` after adding or removing an app.

---

## 4. Bottom Sheets

### 4.1 Add App

- Installed apps with icon and name, and a search box.
- Tapping an app adds it to Blocks.
- The app list comes from the phone, not the server.
- **API call:** `PUT /me/blocked-apps`

### 4.2 Unlock

- The app's name and icon.
- Three options: **5 min · 5 gems**, **10 min · 10 gems**, **15 min · 15 gems**. Options the user cannot afford are disabled.
- **Remove from locked apps** at the bottom.
- Unlocking is not possible while a session is running.
- **API calls:** `POST /unlocks`, or `PUT /me/blocked-apps` to remove.

### 4.3 Profile

- Email.
- **Log out**
- **Delete account**, after a confirmation.
- **API calls:** `POST /auth/logout`, `DELETE /me`

---

## 5. Lock Screen Over Apps

Drawn on top of other apps, so it works when Study to Scroll is closed.

| Situation | What the user sees | Buttons |
|---|---|---|
| The app is unlocked | Nothing; the app opens normally | — |
| No session, no unlock | Full-screen lock with the app name and gem balance | **Unlock with gems**, **Go back** |
| A session is running | “Using this app ends your focus session and you lose its gems.” | **Go back to focus**, **Use app anyway** |

- **Unlock with gems** opens Study to Scroll with the Unlock sheet for that app.
- **Use app anyway** ends the session and then shows the full-screen lock. It never gives free access.
- When an unlock runs out, the full-screen lock returns.

---

## 6. Permissions and the Native Part

> **Built so far — the simple version.** A Kotlin foreground service (`LockService`) checks the open app once a second and covers a locked app with a full-screen message: **Open Study to Scroll** or **Close**. Unlocking happens on the Locked apps screen (**Unlock 10 min · 10 gems**), not on the lock screen itself. The service starts when the app opens and does not start by itself after the phone restarts.

React Native draws the screens. Kotlin does three jobs React Native cannot:

1. **Detect the open app** — checks about once a second which app is on screen.
2. **Stay alive in the background** — a foreground service with a permanent notification runs the timer, heartbeats and lock.
3. **Draw over other apps** — shows the lock screen.

| Permission | Why it is needed |
|---|---|
| Usage access | To know when a locked app is opened |
| Display over other apps | To show the lock on top of another app |
| Notifications | To show the timer while studying |
| Ignore battery optimization | So Android does not stop the timer or lock |
| Auto launch (Realme) | Realme phones close background apps even with the four above |

The test phone is a **Realme 12+ 5G**. The app cannot check the auto-launch setting itself, so that step only asks the user to confirm.

---

## 7. What Is Saved on the Phone

| Data | Where |
|---|---|
| Login token and the user's email | Encrypted storage (Keychain library) |
| Balance and session | Memory only, in Redux |
| Locked apps and running unlocks | A small local copy, so the lock works when the app is closed |

---

## 8. What Was Removed From the Earlier Plan

| Removed | Now |
|---|---|
| Wallet tab and transaction history | Balance on Focus; unlocking on Blocks |
| Active Session and Session Result screens | States of the Focus ring |
| Settings screen | Profile sheet |
| Choose Apps screen in setup | Add App sheet on Blocks |
| “One minute left” unlock warning | Removed |
| Saving daily app usage, and its consent step | Removed |

---

## 9. Open Questions

- Should a new user be sent to Blocks first, since Focus is of little use before an app is locked?
- Is dropping the saved daily usage acceptable? It was agreed earlier, to show before-and-after numbers.
