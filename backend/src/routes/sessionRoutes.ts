import { Router } from 'express';
import { requireLogin } from '../middleware/requireLogin';
import { endActiveSession, getMe, startSession } from '../services/sessionService';

// Every route here needs a login. res.locals.userId is set by requireLogin.
export const sessionRouter = Router();
sessionRouter.use(requireLogin);

sessionRouter.get('/me', async (_req, res) => {
  res.json(await getMe(res.locals.userId));
});

sessionRouter.post('/sessions', async (_req, res) => {
  res.status(201).json(await startSession(res.locals.userId));
});

sessionRouter.post('/sessions/end', async (_req, res) => {
  res.json(await endActiveSession(res.locals.userId));
});
