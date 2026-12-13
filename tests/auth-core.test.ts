import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword, signAuthToken, verifyAuthToken, extractBearerToken } from '../server/services/auth.ts';

describe('auth core (AuditVault)', () => {
  it('hashes and verifies passwords with scrypt', () => {
    const h = hashPassword('compliance-officer-pass');
    expect(h).toMatch(/^[0-9a-f]+:[0-9a-f]+$/);
    expect(verifyPassword('compliance-officer-pass', h)).toBe(true);
    expect(verifyPassword('wrong', h)).toBe(false);
    expect(verifyPassword('wrong', null)).toBe(false);
    expect(verifyPassword('wrong', 'garbage')).toBe(false);
  });

  it('round-trips a signed auth token and rejects tampering', () => {
    const token = signAuthToken({ userId: 3, email: 'a@corp.co', role: 'admin' });
    const decoded = verifyAuthToken(token);
    expect(decoded?.userId).toBe(3);
    expect(decoded?.role).toBe('admin');
    expect(decoded?.exp).toBeGreaterThan(Date.now());
    expect(verifyAuthToken(token.slice(0, -2) + 'xx')).toBeNull();
    expect(verifyAuthToken('not-a-token')).toBeNull();
    expect(verifyAuthToken('a.b.c')).toBeNull();
  });
});
