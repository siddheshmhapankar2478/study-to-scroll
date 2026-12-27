import { logOut } from '../redux/slices/userSlice';
import { store } from '../redux/store';
import { clearLogin } from './savedLogin';

// The API on this computer. The phone or emulator reaches it after: npm run api:connect
// TODO: use the hosted address once the API is online.
const API_URL = 'http://localhost:4000';
const TIMEOUT_MS = 10000;

export type AuthResult = {
  user: { id: number; email: string };
  // Proves who the user is. Sent with every request that needs a login.
  token: string;
};

export type FocusSession = { id: number; secondsLeft: number; gemsToEarn: number };

export type Me = {
  user: { id: number; email: string };
  balance: number;
  // The running session, or null.
  session: FocusSession | null;
  rules: {
    sessionMinutes: number;
    gemsPerSession: number;
    unlockMinutes: number;
    gemsPerUnlock: number;
  };
};

// Calls the API and returns the reply. On any failure it throws an Error
// whose message can be shown to the user as it is.
async function request<Reply>(method: 'GET' | 'POST', path: string, body?: object): Promise<Reply> {
  const token = store.getState().user.token;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body && JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new Error('Cannot reach the server. Check your internet and try again.');
  } finally {
    clearTimeout(timer);
  }

  // The server no longer accepts the saved token, for example after 30 days.
  // Logging out makes Navigation show the Welcome screen.
  if (response.status === 401 && token) {
    await clearLogin();
    store.dispatch(logOut());
  }

  const reply = await response.json().catch(() => undefined);
  if (!response.ok) throw new Error(reply?.error?.message ?? 'Something went wrong. Try again.');
  return reply;
}

export const register = (email: string, password: string) =>
  request<AuthResult>('POST', '/auth/register', { email, password });

export const login = (email: string, password: string) =>
  request<AuthResult>('POST', '/auth/login', { email, password });

export const getMe = () => request<Me>('GET', '/me');

export const startSession = () => request<{ session: FocusSession }>('POST', '/sessions');

// The server decides the result: gems if the full time has passed, 0 if not.
export const endSession = () =>
  request<{ gemsEarned: number; balance: number }>('POST', '/sessions/end');

// Spends gems to unlock one app. Fails if the user does not have enough.
export const unlockApp = (packageName: string) =>
  request<{ minutes: number; balance: number }>('POST', '/unlocks', { packageName });
