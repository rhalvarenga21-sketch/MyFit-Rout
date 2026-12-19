import { describe, expect, it } from 'vitest';
import {
  buildPasswordRecoveryRedirect,
  isPlausibleEmail,
  normalizeEmail,
  parsePasswordRecoveryCallback,
  validateNewPassword,
} from '../utils/passwordRecovery';

describe('password recovery', () => {
  it('parses implicit recovery tokens without exposing them in assertions', () => {
    const parsed = parsePasswordRecoveryCallback(
      '?reset-password=1&lang=pt',
      '#access_token=token&refresh_token=refresh&type=recovery',
    );
    expect(parsed.isRecovery).toBe(true);
    expect(parsed.accessToken).toBeTruthy();
    expect(parsed.refreshToken).toBeTruthy();
    expect(parsed.language).toBe('pt');
  });

  it('parses expired-link errors and PKCE codes', () => {
    expect(parsePasswordRecoveryCallback('?reset-password=1', '#error=access_denied&error_code=otp_expired').errorCode).toBe('otp_expired');
    expect(parsePasswordRecoveryCallback('?reset-password=1&code=abc', '').code).toBe('abc');
  });

  it('builds preview-safe redirects from the current origin', () => {
    expect(buildPasswordRecoveryRedirect('https://preview.example', 'PT')).toBe(
      'https://preview.example/app?reset-password=1&lang=pt',
    );
    expect(buildPasswordRecoveryRedirect('https://preview.example', 'EN', 'https://myfitrout.com/')).toBe(
      'https://myfitrout.com/app?reset-password=1&lang=en',
    );
  });

  it('validates password and email generically', () => {
    expect(validateNewPassword('', '')).toBe('empty');
    expect(validateNewPassword('short', 'short')).toBe('too_short');
    expect(validateNewPassword('long-enough', 'different')).toBe('mismatch');
    expect(validateNewPassword('long-enough', 'long-enough')).toBeNull();
    expect(normalizeEmail(' User@Example.COM ')).toBe('user@example.com');
    expect(isPlausibleEmail('user@example.com')).toBe(true);
    expect(isPlausibleEmail('not-an-email')).toBe(false);
  });
});
