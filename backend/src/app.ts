import express from 'express';
import helmet from 'helmet';
import { authRouter } from './routes/authRoutes';
import { sessionRouter } from './routes/sessionRoutes';
import { errorHandler } from './errors';

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/auth', authRouter);
  app.use(sessionRouter);

  app.use(errorHandler);
  return app;
}
