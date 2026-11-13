const now = () => new Date().toISOString();


export function logInfo(message: string, ...args: unknown[]): void {
  console.log(`[${now()}] [INFO] ${message}`, ...args);
}

export function logError(message: string, ...args: unknown[]): void {
  console.error(`[${now()}] [ERROR] ${message}`, ...args);
}

export function logWarning(message: string, ...args: unknown[]): void {
  console.warn(`[${now()}] [WARN] ${message}`, ...args);
}

export function logDebug(message: string, ...args: unknown[]): void {
  if (process.env.NODE_ENV === 'development') {
    console.log(`[${now()}] [DEBUG] ${message}`, ...args);
  }
}