import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

// An error the app is meant to show, such as "email_taken".
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

// Turns every error into the one shape the app expects.
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  let apiError = new ApiError(500, 'server_error', 'Something went wrong');
  if (error instanceof ApiError) apiError = error;
  else if (error instanceof ZodError) {
    apiError = new ApiError(400, 'invalid_input', error.issues[0]?.message ?? 'Input is wrong');
  } else if (error?.type === 'entity.parse.failed') {
    apiError = new ApiError(400, 'invalid_input', 'The request body is not valid JSON');
  } else console.error(error);

  res.status(apiError.status).json({ error: { code: apiError.code, message: apiError.message } });
};
