import { config } from '../config';
import { GEMS_PER_SESSION } from '../constants';
import { ApiError } from '../errors';
import {
  createSession,
  endSession,
  findActiveSession,
  getBalance,
} from '../repositories/sessionRepository';
import { findUserById } from '../repositories/userRepository';

const SESSION_SECONDS = config.sessionMinutes * 60;

// What the app needs to draw a running session. It gets the seconds left, not
// an end time, so a wrong clock on the phone does not matter.
const describeSession = (session: { id: number; secondsRunning: number }) => ({
  id: session.id,
  secondsLeft: Math.max(0, SESSION_SECONDS - session.secondsRunning),
  gemsToEarn: GEMS_PER_SESSION,
});

// Everything the Focus screen needs when it opens.
export async function getMe(userId: number) {
  const user = await findUserById(userId);
  if (!user) throw new ApiError(401, 'not_logged_in', 'Log in again to continue');

  const session = await findActiveSession(userId);
  return {
    user,
    balance: await getBalance(userId),
    session: session ? describeSession(session) : null,
    rules: { sessionMinutes: config.sessionMinutes, gemsPerSession: GEMS_PER_SESSION },
  };
}

export async function startSession(userId: number) {
  if (await findActiveSession(userId)) {
    throw new ApiError(409, 'session_already_active', 'A session is already running');
  }
  const id = await createSession(userId);
  return { session: describeSession({ id, secondsRunning: 0 }) };
}

// Ends the running session. The server's clock decides the result: gems if the
// full time has passed, nothing if the user ended early.
export async function endActiveSession(userId: number) {
  const session = await findActiveSession(userId);
  const gemsEarned = session && session.secondsRunning >= SESSION_SECONDS ? GEMS_PER_SESSION : 0;
  if (!session || !(await endSession(session.id, gemsEarned))) {
    throw new ApiError(409, 'no_active_session', 'No session is running');
  }
  return { gemsEarned, balance: await getBalance(userId) };
}
