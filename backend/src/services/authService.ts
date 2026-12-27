import { createHash, randomBytes } from 'node:crypto';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { ACCESS_TOKEN_MINUTES, REFRESH_TOKEN_DAYS } from '../constants';
import { ApiError } from '../errors';
import { saveRefreshToken } from '../repositories/refreshTokenRepository';
import { createUser, findUserByEmail } from '../repositories/userRepository';

type User = { id: number; email: string };

// Logs the user in: a short-lived access token plus a refresh token.
// Only a hash of the refresh token is saved, so a leaked database cannot log anyone in.
async function createTokens(user: User) {
  const accessToken = jwt.sign({}, config.jwtSecret, {
    subject: String(user.id),
    expiresIn: `${ACCESS_TOKEN_MINUTES}m`,
  });
  const refreshToken = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(refreshToken).digest('hex');
  await saveRefreshToken(user.id, tokenHash, REFRESH_TOKEN_DAYS);
  return { user, accessToken, refreshToken };
}

export async function register(email: string, password: string) {
  const id = await createUser(email, await argon2.hash(password));
  if (id === undefined) {
    throw new ApiError(409, 'email_taken', 'This email already has an account');
  }
  return createTokens({ id, email });
}

// Checked when the email has no account, so a wrong email takes as long as a wrong password.
const unusedHash = argon2.hash(randomBytes(16));

export async function login(email: string, password: string) {
  const user = await findUserByEmail(email);
  const isPasswordRight = await argon2.verify(
    user ? user.passwordHash : await unusedHash,
    password,
  );
  if (!user || !isPasswordRight) {
    throw new ApiError(401, 'invalid_credentials', 'Wrong email or password');
  }
  return createTokens({ id: user.id, email: user.email });
}
