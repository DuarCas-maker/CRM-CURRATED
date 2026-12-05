import { WorkspaceReader } from "./workspace-reader";

/** Bound read lifetime; cancellation never retries or replays a campaign command. */
export async function campaignRead<T>(
  url: string,
  signal?: AbortSignal,
  options: { fetchImpl?: typeof fetch; timeoutMs?: number } = {},
): Promise<T> {
  signal?.throwIfAborted();
  const reader = new WorkspaceReader<T>(options.fetchImpl, options.timeoutMs);
  const cancel = () => reader.cancel();
  signal?.addEventListener("abort", cancel, { once: true });
  try {
    const result = await reader.read(url);
    if (result === undefined) throw new DOMException("Aborted", "AbortError");
    return result;
  } finally {
    signal?.removeEventListener("abort", cancel);
    reader.cancel();
  }
}
