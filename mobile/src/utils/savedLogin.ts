import * as Keychain from 'react-native-keychain';
import type { AuthResult } from './api';

// Keeps the login in the phone's encrypted storage, so the user stays logged
// in after closing the app. If the storage fails, nothing breaks: the user
// just logs in again next time.

export async function saveLogin(login: AuthResult) {
  await Keychain.setGenericPassword('login', JSON.stringify(login)).catch(() => {});
}

// Returns the saved login, or undefined if there is none.
export async function loadLogin(): Promise<AuthResult | undefined> {
  try {
    const saved = await Keychain.getGenericPassword();
    return saved ? JSON.parse(saved.password) : undefined;
  } catch {
    return undefined;
  }
}

export async function clearLogin() {
  await Keychain.resetGenericPassword().catch(() => {});
}
