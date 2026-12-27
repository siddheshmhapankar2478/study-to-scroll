# Study to Scroll

Earn Instagram time by studying. Android app (React Native) with a Node.js, Express and MySQL backend.

Lock the apps that distract you, earn gems by finishing 30-minute focus sessions, and spend gems to unlock an app for 10 minutes.

The screenshots and the video below were taken on an Android emulator with a demo account.

## Demo

The whole loop in one minute: study, earn gems, lock an app, get blocked, unlock it.

![Demo of the whole loop](doc/media/demo.gif)

The same recording as a video file: [demo.mp4](doc/media/demo.mp4).

What happens in the video:

1. The user taps **Start focus timer**. A 30-minute session starts.
2. The session ends and the user earns 30 gems. The 30 minutes are skipped for the recording; the short visit to another screen is where the skip happens.
3. The user opens **Choose apps to lock** and switches on YouTube.
4. The user opens YouTube from the home screen. The lock covers it.
5. The user taps **Open Study to Scroll**, then **Unlock 10 min · 10 gems**.
6. YouTube opens and can be used for 10 minutes.

## Screens and flows

### Flow 1: Getting started

A new user creates an account, logs in, and allows the permissions the lock needs.

<table><tr><td align="center"><img src="doc/media/01-welcome.png" width="230"><br>Welcome</td><td align="center"><img src="doc/media/02-signup.png" width="230"><br>Sign up</td><td align="center"><img src="doc/media/03-login.png" width="230"><br>Log in</td></tr></table>

1. **Welcome** explains the idea. The user picks **Create account** or **Log in**.
2. **Sign up** asks for an email and a password, then sends the user to Log in.
3. **Log in** opens the app. The login is saved on the phone, so the user stays logged in after closing the app.

#### Permissions

The app asks for one permission at a time. **Allow** opens the right Android setting. When the user comes back, the app checks the setting and moves to the next step.

<table><tr><td align="center"><img src="doc/media/04-permission-usage.png" width="230"><br>Step 1: Usage access</td><td align="center"><img src="doc/media/06-permission-overlay.png" width="230"><br>Step 2: Display over other apps</td><td align="center"><img src="doc/media/07-permission-notifications.png" width="230"><br>Step 3: Notifications</td></tr></table>

<table><tr><td align="center"><img src="doc/media/08-permission-battery.png" width="230"><br>Step 4: Run in the background</td><td align="center"><img src="doc/media/05-permission-why.png" width="230"><br>Why these permissions?</td></tr></table>

| Permission | Why the app needs it |
|---|---|
| Usage access | To know when a locked app is opened |
| Display over other apps | To show the lock on top of another app |
| Notifications | To show that the lock is running |
| Run in the background | So Android does not stop the lock |

Realme, Oppo and OnePlus phones get a fifth step, **Auto launch**, because those phones close background apps.

### Flow 2: Study and earn gems

The Focus screen is the home screen. It shows the gem balance and the focus timer.

<table><tr><td align="center"><img src="doc/media/09-focus-idle.png" width="230"><br>Ready to start</td><td align="center"><img src="doc/media/10-focus-running.png" width="230"><br>Session running</td><td align="center"><img src="doc/media/13-focus-earned.png" width="230"><br>Session finished</td></tr></table>

1. The user taps **Start focus timer**. The server starts a 30-minute session.
2. The timer counts down. If the user closes the app, the timer continues from the right time when they come back.
3. At zero the app collects the reward: **30 gems**.

The server decides the result with its own clock. The phone only shows the countdown, so changing the phone's clock earns nothing.

#### Ending early

<table><tr><td align="center"><img src="doc/media/11-focus-end-confirm.png" width="230"><br>The app asks first</td><td align="center"><img src="doc/media/12-focus-ended-early.png" width="230"><br>No gems for an early end</td></tr></table>

**End session** asks the user to confirm. A session that ends early earns no gems.

### Flow 3: Lock apps

<table><tr><td align="center"><img src="doc/media/14-locked-apps-empty.png" width="230"><br>Apps on the phone</td><td align="center"><img src="doc/media/15-locked-apps.png" width="230"><br>Chrome and Camera locked</td><td align="center"><img src="doc/media/16-lock-screen.png" width="230"><br>Opening a locked app</td></tr></table>

1. **Choose apps to lock** on the Focus screen opens the list of apps on the phone.
2. The user switches on the apps to lock. The choice is saved on the phone right away.
3. When the user opens a locked app, the lock covers it. **Open Study to Scroll** goes to the app, and **Close** goes to the home screen.

The lock is an Android background service. It keeps working when Study to Scroll is closed.

### Flow 4: Spend gems to unlock

<table><tr><td align="center"><img src="doc/media/15-locked-apps.png" width="230"><br>Each locked app has an Unlock button</td><td align="center"><img src="doc/media/17-locked-apps-unlocked.png" width="230"><br>Chrome unlocked for 10 minutes</td></tr></table>

1. The user taps **Unlock 10 min · 10 gems** on a locked app.
2. The server takes 10 gems. It refuses if the user does not have enough.
3. The app opens and can be used for 10 minutes. Then it is locked again.

### Flow 5: A focus session locks everything again

<table><tr><td align="center"><img src="doc/media/18-focus-start-warning.png" width="230"><br>Warning before starting</td><td align="center"><img src="doc/media/19-lock-screen-session.png" width="230"><br>Locked during a session</td></tr></table>

1. If an app is unlocked when the user starts a session, the app warns that it will be locked again.
2. During a session every locked app stays locked, and gems cannot be spent. The lock says **Locked until your focus session ends**.

## Running it

### Backend

Needs Node 22, and MySQL and Redis from Homebrew (`brew install mysql redis`).

```bash
cd backend
npm install
cp .env.example .env   # then fill it in
npm run services       # starts MySQL on port 3307 and Redis
npm run migrate        # creates the database tables
npm run dev            # http://localhost:4000/health
```

Stop MySQL and Redis with `npm run services:stop`.

Run the tests with `npm test`. They use the `TEST_DATABASE_URL` database.

### Mobile (Android)

Needs JDK 17 and the Android SDK, with an emulator running or a phone connected.

```bash
cd mobile
npm install
npm start              # in one terminal
npm run android        # in another
```
