import { vi } from 'vitest';

export interface QueryResult {
  data: unknown;
  error: unknown;
}

/**
 * Minimal chainable Supabase query mock. The returned query is thenable so
 * `await db.from(...).select()` resolves to the configured result, and every
 * builder method returns the same object to allow arbitrary chaining.
 */
export function createQuery(result: QueryResult) {
  const query: Record<string, unknown> = {};

  const chain = () => query;

  query.select = vi.fn(chain);
  query.insert = vi.fn(chain);
  query.update = vi.fn(chain);
  query.delete = vi.fn(chain);
  query.eq = vi.fn(chain);
  query.range = vi.fn(chain);
  query.maybeSingle = vi.fn(() => Promise.resolve(result));
  query.single = vi.fn(() => Promise.resolve(result));
  query.then = (
    resolve: (value: QueryResult) => unknown,
    reject?: (reason: unknown) => unknown
  ) => Promise.resolve(result).then(resolve, reject);

  return query as Record<string, ReturnType<typeof vi.fn>> & {
    then: (
      resolve: (value: QueryResult) => unknown,
      reject?: (reason: unknown) => unknown
    ) => Promise<unknown>;
  };
}

/** Silences console.error while a test exercises an error path. */
export function silenceConsoleError() {
  return vi.spyOn(console, 'error').mockImplementation(() => {});
}
