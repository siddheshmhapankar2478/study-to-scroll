# Study to Scroll

Earn Instagram time by studying. Android app (React Native) with a Node.js, Express and MySQL backend.

Status: the API has register and login. The app does not call them yet.

## Backend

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

## Mobile (Android)

Needs JDK 17 and the Android SDK, with an emulator running or a phone connected.

```bash
cd mobile
npm install
npm start              # in one terminal
npm run android        # in another
```
