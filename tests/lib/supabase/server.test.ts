import { describe, it, expect, vi, beforeEach } from 'vitest';

const mocks = vi.hoisted(() => ({
  cookies: vi.fn(),
  createServerClient: vi.fn((_url: string, _key: string, _options: unknown) => ({
    from: vi.fn(),
  })),
}));

vi.mock('next/headers', () => ({ cookies: mocks.cookies }));
vi.mock('@supabase/ssr', () => ({
  createServerClient: mocks.createServerClient,
}));
vi.mock('../../../src/lib/supabase/env', () => ({
  supabaseUrl: 'https://example.supabase.co',
  supabaseKey: 'publishable-key',
}));

import { createClient } from '../../../src/lib/supabase/server';

type ServerClientOptions = {
  cookies: {
    getAll: () => unknown;
    setAll: (
      cookiesToSet: {
        name: string;
        value: string;
        options: Record<string, unknown>;
      }[]
    ) => void;
  };
};

function optionsFromLastCall(): ServerClientOptions {
  const call = mocks.createServerClient.mock.calls.at(-1);
  return call?.[2] as unknown as ServerClientOptions;
}

describe('server supabase client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates the client from the server cookie store', async () => {
    const cookieStore = {
      getAll: vi.fn(() => [{ name: 'sb-session', value: 'session' }]),
      set: vi.fn(),
    };
    mocks.cookies.mockResolvedValue(cookieStore);

    const client = await createClient();

    expect(client).toBeDefined();
    expect(mocks.createServerClient).toHaveBeenCalledWith(
      'https://example.supabase.co',
      'publishable-key',
      expect.any(Object)
    );
    expect(optionsFromLastCall().cookies.getAll()).toEqual([
      { name: 'sb-session', value: 'session' },
    ]);
  });

  it('writes refreshed cookies to the cookie store', async () => {
    const cookieStore = { getAll: vi.fn(() => []), set: vi.fn() };
    mocks.cookies.mockResolvedValue(cookieStore);

    await createClient();

    optionsFromLastCall().cookies.setAll([
      { name: 'sb-access-token', value: 'token', options: { path: '/' } },
    ]);

    expect(cookieStore.set).toHaveBeenCalledWith('sb-access-token', 'token', {
      path: '/',
    });
  });

  it('swallows write errors from read-only server components', async () => {
    const cookieStore = {
      getAll: vi.fn(() => []),
      set: vi.fn(() => {
        throw new Error('Cookies can only be modified in a Server Action');
      }),
    };
    mocks.cookies.mockResolvedValue(cookieStore);

    await createClient();

    expect(() =>
      optionsFromLastCall().cookies.setAll([
        { name: 'sb-access-token', value: 'token', options: { path: '/' } },
      ])
    ).not.toThrow();
  });
});
