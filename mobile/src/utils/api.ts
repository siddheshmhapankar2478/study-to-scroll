// The API on this computer. The phone or emulator reaches it after: npm run api:connect
// TODO: use the hosted address once the API is online.
const API_URL = 'http://localhost:4000';
const TIMEOUT_MS = 10000;

export type AuthResult = {
  user: { id: number; email: string };
  // Proves who the user is. Sent with every request that needs a login.
  token: string;
};

// Sends JSON and returns the reply. On any failure it throws an Error
// whose message can be shown to the user as it is.
async function post<Reply>(path: string, body: object): Promise<Reply> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new Error('Cannot reach the server. Check your internet and try again.');
  } finally {
    clearTimeout(timer);
  }

  const reply = await response.json().catch(() => undefined);
  if (!response.ok) throw new Error(reply?.error?.message ?? 'Something went wrong. Try again.');
  return reply;
}

export const register = (email: string, password: string) =>
  post<AuthResult>('/auth/register', { email, password });

export const login = (email: string, password: string) =>
  post<AuthResult>('/auth/login', { email, password });
