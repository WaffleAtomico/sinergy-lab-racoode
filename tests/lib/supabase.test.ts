import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { mockCreateClient } = vi.hoisted(() => ({
  mockCreateClient: vi.fn(() => ({ from: vi.fn() })),
}));

vi.mock('@supabase/supabase-js', () => ({ createClient: mockCreateClient }));

describe('supabase client', () => {
  beforeEach(() => {
    vi.resetModules();
    mockCreateClient.mockClear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('creates the client from the database URL and publishable key', async () => {
    vi.stubEnv('DATABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('PUBLISHABLE_KEY', 'anon-key');
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const mod = await import('../../src/lib/supabase');

    expect(mockCreateClient).toHaveBeenCalledWith(
      'https://example.supabase.co',
      'anon-key'
    );
    expect(mod.db).toBeDefined();
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('warns and falls back to empty credentials when the env vars are missing', async () => {
    vi.stubEnv('DATABASE_URL', '');
    vi.stubEnv('PUBLISHABLE_KEY', '');
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    await import('../../src/lib/supabase');

    expect(warnSpy).toHaveBeenCalledWith(
      'Supabase URL is missing from environment variables'
    );
    expect(warnSpy).toHaveBeenCalledWith(
      'Supabase publishable key is missing from environment variables'
    );
    expect(mockCreateClient).toHaveBeenCalledWith('', '');
  });
});
