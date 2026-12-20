import { describe, expect, it } from 'vitest';
import { urlBase64ToBytes } from './pushClient';

describe('clé VAPID', () => {
  it('décode une clé base64url (65 octets, sans rembourrage)', () => {
    // 65 octets : 0x04 puis 64 octets.
    const bytes = new Uint8Array(65).map((_, i) => (i === 0 ? 4 : i));
    const b64 = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const out = urlBase64ToBytes(b64);
    expect(out).toHaveLength(65);
    expect([...out]).toEqual([...bytes]);
  });
});
