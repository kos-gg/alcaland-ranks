import { afterEach, describe, expect, it, vi } from 'vitest';
import { login } from './authApi.ts';

afterEach(() => vi.unstubAllGlobals());

describe('login', () => {
  it('sends a password with ñ and accents in UTF-8', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({}));
    vi.stubGlobal('fetch', fetchMock);

    await login('jaina', 'contraseña más €');

    const [, { headers }] = fetchMock.mock.calls[0];
    const sent = Buffer.from(headers.Authorization.replace('Basic ', ''), 'base64');
    expect(sent.toString('utf8')).toBe('jaina:contraseña más €');
  });
});
