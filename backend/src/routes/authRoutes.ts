import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { AUTH_ATTEMPTS_PER_15_MINUTES, MIN_PASSWORD_LENGTH } from '../constants';
import { ApiError } from '../errors';
import { login, register } from '../services/authService';

const email = z
  .string('Enter your email')
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email').max(254, 'Enter a valid email'));

const registerBody = z.object({
  email,
  password: z
    .string('Enter a password')
    .min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters`)
    .max(200, 'Use at most 200 characters'),
});

const loginBody = z.object({
  email,
  password: z.string('Enter your password').min(1, 'Enter your password').max(200),
});

export const authRouter = Router();

authRouter.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: AUTH_ATTEMPTS_PER_15_MINUTES,
    handler: () => {
      throw new ApiError(429, 'too_many_attempts', 'Too many attempts. Try again in a few minutes');
    },
  }),
);

authRouter.post('/register', async (req, res) => {
  const body = registerBody.parse(req.body);
  res.status(201).json(await register(body.email, body.password));
});

authRouter.post('/login', async (req, res) => {
  const body = loginBody.parse(req.body);
  res.json(await login(body.email, body.password));
});
