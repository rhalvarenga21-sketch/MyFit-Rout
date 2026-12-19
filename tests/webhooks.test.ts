import { afterEach, describe, expect, it, vi } from 'vitest';

const mockResponse = () => {
  const res: any = {
    statusCode: 0,
    body: undefined,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(body: unknown) {
      this.body = body;
      return this;
    },
  };
  return res;
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('webhook authentication', () => {
  it('Hotmart fails closed without a configured secret', async () => {
    vi.stubEnv('HOTMART_HOTTOK', '');
    const { default: handler } = await import('../api/hotmart-webhook');
    const res = mockResponse();

    await handler({ method: 'POST', headers: {}, body: {} }, res);

    expect(res.statusCode).toBe(503);
  });

  it('Hotmart rejects an invalid secret before processing', async () => {
    vi.stubEnv('HOTMART_HOTTOK', 'expected-secret');
    const { default: handler } = await import('../api/hotmart-webhook');
    const res = mockResponse();

    await handler(
      { method: 'POST', headers: {}, body: { hottok: 'wrong-secret' } },
      res,
    );

    expect(res.statusCode).toBe(401);
  });

  it('Lastlink fails closed without a configured secret', async () => {
    vi.stubEnv('LASTLINK_WEBHOOK_SECRET', '');
    const { default: handler } = await import('../api/lastlink-webhook');
    const res = mockResponse();

    await handler({ method: 'POST', headers: {}, body: {} }, res);

    expect(res.statusCode).toBe(503);
  });

  it('Lastlink rejects an invalid secret before sending email', async () => {
    vi.stubEnv('LASTLINK_WEBHOOK_SECRET', 'expected-secret');
    const { default: handler } = await import('../api/lastlink-webhook');
    const res = mockResponse();

    await handler(
      { method: 'POST', headers: { 'x-lastlink-secret': 'wrong-secret' }, body: {} },
      res,
    );

    expect(res.statusCode).toBe(401);
  });
});

describe('Coach API authentication', () => {
  it('fails closed when server configuration is missing', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    vi.stubEnv('SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('SUPABASE_ANON_KEY', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    const { default: handler } = await import('../api/coach');
    const res = mockResponse();

    await handler({ method: 'POST', headers: {}, body: { query: 'Olá' } }, res);

    expect(res.statusCode).toBe(503);
  });
});
