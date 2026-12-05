/** Read-only handlers propagate cancellation; writes deliberately do not use this. */
export function readRequestFetch(
  signal?: AbortSignal,
  fetchImpl: typeof fetch = fetch,
): typeof fetch {
  return async (input, init) => {
    const sources = [
      signal,
      init?.signal,
      input instanceof Request ? input.signal : undefined,
    ].filter((value): value is AbortSignal => !!value);
    const combined = sources.length ? AbortSignal.any(sources) : undefined;
    combined?.throwIfAborted();
    return fetchImpl.call(
      globalThis,
      input,
      combined ? { ...init, signal: combined } : init,
    );
  };
}
