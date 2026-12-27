import 'dotenv/config';
import { z } from 'zod';

export const config = z.object({ PORT: z.coerce.number().int().default(4000) }).parse(process.env);
