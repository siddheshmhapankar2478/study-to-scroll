import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { ApiError } from '../errors';

// Runs before every route that needs a login. It checks the token from the
// Authorization header and puts the user's id in res.locals.userId.
export const requireLogin: RequestHandler = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  try {
    // Throws if the token is missing, changed, expired, or not signed by this server.
    const { sub } = jwt.verify(token ?? '', config.jwtSecret);
    res.locals.userId = Number(sub);
  } catch {
    throw new ApiError(401, 'not_logged_in', 'Log in again to continue');
  }
  next();
};
