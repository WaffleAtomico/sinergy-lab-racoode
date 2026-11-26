import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { logInfo, logError, logWarning, logDebug } from '../../src/utils/logger';

const FIXED_DATE = new Date('2024-01-01T00:00:00.000Z');

describe('logger utils', () => {
  let logSpy: ReturnType<typeof vi.spyOn>;
  let errorSpy: ReturnType<typeof vi.spyOn>;
  let warnSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(FIXED_DATE);
    logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('logInfo prefixes the message with a timestamp and INFO level', () => {
    logInfo('server started', { port: 3000 });

    expect(logSpy).toHaveBeenCalledWith(
      `[${FIXED_DATE.toISOString()}] [INFO] server started`,
      { port: 3000 }
    );
  });

  it('logError prefixes the message with a timestamp and ERROR level', () => {
    logError('something failed');

    expect(errorSpy).toHaveBeenCalledWith(
      `[${FIXED_DATE.toISOString()}] [ERROR] something failed`
    );
  });

  it('logWarning prefixes the message with a timestamp and WARN level', () => {
    logWarning('careful');

    expect(warnSpy).toHaveBeenCalledWith(
      `[${FIXED_DATE.toISOString()}] [WARN] careful`
    );
  });

  it('logDebug does nothing outside development', () => {
    vi.stubEnv('NODE_ENV', 'test');

    logDebug('hidden message');

    expect(logSpy).not.toHaveBeenCalled();
  });

  it('logDebug logs in development', () => {
    vi.stubEnv('NODE_ENV', 'development');

    logDebug('visible message', 42);

    expect(logSpy).toHaveBeenCalledWith(
      `[${FIXED_DATE.toISOString()}] [DEBUG] visible message`,
      42
    );
  });
});
