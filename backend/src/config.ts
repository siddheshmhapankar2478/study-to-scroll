import 'dotenv/config';
import { z } from 'zod';

const env = z
  .object({
    PORT: z.coerce.number().int().default(4000),
    DATABASE_URL: z.string().min(1),
    TEST_DATABASE_URL: z.string().optional(),
    JWT_SECRET: z.string().min(32),
  })
  .parse(process.env);

// Tests use their own database so they never touch real data.
const isTest = process.env.NODE_ENV === 'test';
if (isTest && !env.TEST_DATABASE_URL) throw new Error('Set TEST_DATABASE_URL to run the tests');

export const config = {
  port: env.PORT,
  databaseUrl: isTest ? env.TEST_DATABASE_URL! : env.DATABASE_URL,
  jwtSecret: env.JWT_SECRET,
};
