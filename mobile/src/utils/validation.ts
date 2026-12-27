export const MIN_PASSWORD_LENGTH = 8;

// Each check returns the message to show, or undefined when the value is fine.

export function checkEmail(email: string) {
  if (!email.trim()) return 'Enter your email';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Enter a valid email';
  return undefined;
}

export function checkNewPassword(password: string) {
  if (!password) return 'Enter a password';
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  return undefined;
}
