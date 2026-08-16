type IdleGlobal = typeof globalThis & {
  requestIdleCallback?: (
    callback: () => void,
    options?: { timeout?: number },
  ) => number;
  cancelIdleCallback?: (handle: number) => void;
};

export function scheduleIdleTask(callback: () => void): { cancel: () => void } {
  const globalScope = globalThis as IdleGlobal;

  if (globalScope.requestIdleCallback) {
    const handle = globalScope.requestIdleCallback(callback, { timeout: 500 });
    return {
      cancel: () => globalScope.cancelIdleCallback?.(handle),
    };
  }

  const timeout = setTimeout(callback, 0);
  return { cancel: () => clearTimeout(timeout) };
}
