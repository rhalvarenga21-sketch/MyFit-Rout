export interface PasswordRecoveryCallback {
  isRecovery: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  code: string | null;
  errorCode: string | null;
  language: string | null;
}

const paramsFromHash = (hash: string) => {
  const raw = hash.replace(/^#/, '');
  const tokenStart = raw.indexOf('access_token=');
  const query = tokenStart >= 0 ? raw.slice(tokenStart) : raw;
  return new URLSearchParams(query);
};

export const parsePasswordRecoveryCallback = (
  search: string,
  hash: string,
): PasswordRecoveryCallback => {
  const query = new URLSearchParams(search.replace(/^\?/, ''));
  const fragment = paramsFromHash(hash);
  const type = fragment.get('type') || query.get('type');
  const marker = query.get('reset-password') || fragment.get('reset-password');
  const errorCode =
    fragment.get('error_code') ||
    query.get('error_code') ||
    fragment.get('error') ||
    query.get('error');

  return {
    isRecovery: type === 'recovery' || marker !== null || hash.includes('reset-password'),
    accessToken: fragment.get('access_token'),
    refreshToken: fragment.get('refresh_token'),
    code: query.get('code'),
    errorCode,
    language: query.get('lang'),
  };
};

export const buildPasswordRecoveryRedirect = (
  origin: string,
  language: string,
  configuredAppUrl?: string,
) => {
  const base = (configuredAppUrl || origin).replace(/\/$/, '');
  const url = new URL(`${base}/app`);
  url.searchParams.set('reset-password', '1');
  url.searchParams.set('lang', language.toLowerCase());
  return url.toString();
};

export const validateNewPassword = (
  password: string,
  confirmation: string,
): 'empty' | 'too_short' | 'mismatch' | null => {
  if (!password || !confirmation) return 'empty';
  if (password.length < 8) return 'too_short';
  if (password !== confirmation) return 'mismatch';
  return null;
};

export const normalizeEmail = (email: string) => email.trim().toLowerCase();
export const isPlausibleEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
