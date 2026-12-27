import request from 'supertest';
import { createApp } from '../src/app';
import { config } from '../src/config';
import { GEMS_PER_SESSION, GEMS_PER_UNLOCK, UNLOCK_MINUTES } from '../src/constants';
import { db } from '../src/db';
import { migrate } from '../src/migrate';

const app = createApp();
let token: string;

const get = (path: string) => request(app).get(path).set('Authorization', `Bearer ${token}`);
const post = (path: string) => request(app).post(path).set('Authorization', `Bearer ${token}`);

// Moves the running session's start into the past, as if time had gone by.
const passMinutes = (minutes: number) =>
  db.query(
    'UPDATE sessions SET started_at = started_at - INTERVAL ? MINUTE WHERE ended_at IS NULL',
    [minutes],
  );

beforeAll(async () => {
  await migrate();
  await db.query('DELETE FROM users');
  const response = await request(app)
    .post('/auth/register')
    .send({ email: 'ravi@example.com', password: 'correct-horse' });
  token = response.body.token;
});
afterAll(() => db.end());

test('every route needs a valid token', async () => {
  const noToken = await request(app).get('/me');
  expect(noToken.status).toBe(401);
  expect(noToken.body.error.code).toBe('not_logged_in');

  const badToken = await request(app).get('/me').set('Authorization', 'Bearer not-a-token');
  expect(badToken.status).toBe(401);
});

test('a new user has no gems and no session', async () => {
  const response = await get('/me');
  expect(response.status).toBe(200);
  expect(response.body).toEqual({
    user: { id: expect.any(Number), email: 'ravi@example.com' },
    balance: 0,
    session: null,
    rules: {
      sessionMinutes: config.sessionMinutes,
      gemsPerSession: GEMS_PER_SESSION,
      unlockMinutes: UNLOCK_MINUTES,
      gemsPerUnlock: GEMS_PER_UNLOCK,
    },
  });
});

test('unlocking an app needs enough gems', async () => {
  const response = await post('/unlocks').send({ packageName: 'com.instagram.android' });
  expect(response.status).toBe(409);
  expect(response.body.error.code).toBe('not_enough_gems');
});

test('ending a session early earns nothing', async () => {
  const start = await post('/sessions');
  expect(start.status).toBe(201);
  expect(start.body.session).toEqual({
    id: expect.any(Number),
    secondsLeft: config.sessionMinutes * 60,
    gemsToEarn: GEMS_PER_SESSION,
  });

  const second = await post('/sessions');
  expect(second.status).toBe(409);
  expect(second.body.error.code).toBe('session_already_active');

  await passMinutes(config.sessionMinutes - 1);
  const me = await get('/me');
  expect(me.body.session.secondsLeft).toBeLessThanOrEqual(60);
  expect(me.body.session.secondsLeft).toBeGreaterThan(50);

  const end = await post('/sessions/end');
  expect(end.status).toBe(200);
  expect(end.body).toEqual({ gemsEarned: 0, balance: 0 });
});

test('finishing a session earns gems, once', async () => {
  await post('/sessions');
  await passMinutes(config.sessionMinutes);

  const end = await post('/sessions/end');
  expect(end.body).toEqual({ gemsEarned: GEMS_PER_SESSION, balance: GEMS_PER_SESSION });

  const again = await post('/sessions/end');
  expect(again.status).toBe(409);
  expect(again.body.error.code).toBe('no_active_session');

  const me = await get('/me');
  expect(me.body.balance).toBe(GEMS_PER_SESSION);
  expect(me.body.session).toBeNull();
});

test('unlocking an app spends gems', async () => {
  const response = await post('/unlocks').send({ packageName: 'com.instagram.android' });
  expect(response.status).toBe(201);
  expect(response.body).toEqual({
    minutes: UNLOCK_MINUTES,
    balance: GEMS_PER_SESSION - GEMS_PER_UNLOCK,
  });

  const me = await get('/me');
  expect(me.body.balance).toBe(GEMS_PER_SESSION - GEMS_PER_UNLOCK);
});

test('two unlocks at the same moment cannot spend the same gems', async () => {
  // Leave exactly enough gems for one unlock.
  await db.query('UPDATE unlocks SET gems_spent = ?', [GEMS_PER_SESSION - GEMS_PER_UNLOCK]);

  const replies = await Promise.all([
    post('/unlocks').send({ packageName: 'com.a' }),
    post('/unlocks').send({ packageName: 'com.b' }),
  ]);
  expect(replies.map(reply => reply.status).sort()).toEqual([201, 409]);
  expect((await get('/me')).body.balance).toBe(0);
});

test('an app cannot be unlocked during a focus session', async () => {
  await post('/sessions');
  const response = await post('/unlocks').send({ packageName: 'com.instagram.android' });
  expect(response.status).toBe(409);
  expect(response.body.error.code).toBe('session_active');
});
