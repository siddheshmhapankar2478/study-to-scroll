import request from 'supertest';
import { createApp } from '../src/app';
import { db } from '../src/db';
import { migrate } from '../src/migrate';

const app = createApp();
const account = { email: 'asha@example.com', password: 'correct-horse' };

beforeAll(async () => {
  await migrate();
  await db.query('DELETE FROM users');
});
afterAll(() => db.end());

test('register creates an account and logs the user in', async () => {
  const response = await request(app)
    .post('/auth/register')
    .send({ email: '  Asha@Example.com ', password: account.password });

  expect(response.status).toBe(201);
  expect(response.body.user).toEqual({ id: expect.any(Number), email: account.email });
  expect(response.body.accessToken).toEqual(expect.any(String));
  expect(response.body.refreshToken).toEqual(expect.any(String));

  const [rows] = await db.query('SELECT password_hash FROM users');
  expect((rows as { password_hash: string }[])[0]?.password_hash).toMatch(/^\$argon2/);
});

test('register rejects an email that already has an account', async () => {
  const response = await request(app).post('/auth/register').send(account);
  expect(response.status).toBe(409);
  expect(response.body).toEqual({
    error: { code: 'email_taken', message: 'This email already has an account' },
  });
});

test('register rejects a bad email and a short password', async () => {
  const badEmail = await request(app).post('/auth/register').send({ ...account, email: 'asha' });
  expect(badEmail.status).toBe(400);
  expect(badEmail.body.error.code).toBe('invalid_input');

  const shortPassword = await request(app)
    .post('/auth/register')
    .send({ email: 'new@example.com', password: 'short' });
  expect(shortPassword.status).toBe(400);
  expect(shortPassword.body.error.message).toBe('Use at least 8 characters');
});

test('login works with the right password', async () => {
  const response = await request(app).post('/auth/login').send(account);
  expect(response.status).toBe(200);
  expect(response.body.user.email).toBe(account.email);
  expect(response.body.accessToken).toEqual(expect.any(String));
});

test('login gives the same error for a wrong password and an unknown email', async () => {
  const wrongPassword = await request(app)
    .post('/auth/login')
    .send({ ...account, password: 'wrong-password' });
  const unknownEmail = await request(app)
    .post('/auth/login')
    .send({ ...account, email: 'nobody@example.com' });

  expect(wrongPassword.status).toBe(401);
  expect(unknownEmail.status).toBe(401);
  expect(unknownEmail.body).toEqual(wrongPassword.body);
  expect(wrongPassword.body.error.code).toBe('invalid_credentials');
});
