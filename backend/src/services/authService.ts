import { randomBytes } from 'node:crypto';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { TOKEN_DAYS } from '../constants';
import { ApiError } from '../errors';
import { createUser, findUserByEmail } from '../repositories/userRepository';

type User = { id: number; email: string };

// Logs the user in. The token is a signed note saying "this is user 12" that
// the app sends with every request. Only the server can sign one, so nothing
// about it is saved in the database.
function logIn(user: User) {
  const token = jwt.sign({}, config.jwtSecret, {
    subject: String(user.id),
    expiresIn: `${TOKEN_DAYS}d`,
  });
  return { user, token };
}

export async function register(email: string, password: string) {
  const id = await createUser(email, await argon2.hash(password));
  if (id === undefined) {
    throw new ApiError(409, 'email_taken', 'This email already has an account');
  }
  return logIn({ id, email });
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
  return logIn({ id: user.id, email: user.email });
}
