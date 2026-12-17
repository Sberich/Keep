import { describe, it, expect } from 'vitest';
import { signSession, verifySession, parseCookie } from './auth';

describe('session auth', () => {
  const secret = 'test-session-secret-12345';

  it('signs and verifies a valid session token', async () => {
    const exp = Date.now() + 60_000;
    const token = await signSession(secret, exp);
    expect(await verifySession(secret, token)).toBe(true);
  });

  it('rejects a tampered token', async () => {
    const exp = Date.now() + 60_000;
    const token = await signSession(secret, exp);
    const tampered = token.slice(0, -1) + (token.endsWith('a') ? 'b' : 'a');
    expect(await verifySession(secret, tampered)).toBe(false);
  });

  it('rejects an expired token', async () => {
    const exp = Date.now() - 1000;
    const token = await signSession(secret, exp);
    expect(await verifySession(secret, token)).toBe(false);
  });

  it('parses cookie header', () => {
    expect(parseCookie('foo=1; keep_session=abc.def; bar=2', 'keep_session')).toBe('abc.def');
    expect(parseCookie(null, 'keep_session')).toBeUndefined();
  });
});
