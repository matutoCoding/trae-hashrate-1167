const locks: Map<string, Promise<void>> = new Map();

export const acquireLock = async (key: string): Promise<() => void> => {
  console.log('[Concurrency] Attempting to acquire lock:', key);

  while (locks.has(key)) {
    await locks.get(key);
  }

  let resolveLock: () => void = () => {};
  const lockPromise = new Promise<void>((resolve) => {
    resolveLock = resolve;
  });

  locks.set(key, lockPromise);
  console.log('[Concurrency] Lock acquired:', key);

  return () => {
    console.log('[Concurrency] Lock released:', key);
    locks.delete(key);
    resolveLock();
  };
};

export const withLock = async <T>(key: string, fn: () => Promise<T>): Promise<T> => {
  const release = await acquireLock(key);
  try {
    return await fn();
  } finally {
    release();
  }
};
