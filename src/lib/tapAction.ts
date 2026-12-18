/**
 * Routes quick repeated taps on the same key to `onDoubleTap` while ensuring
 * tapping a different key flushes the previous pending single-tap immediately.
 */
export function createTapRouter<K>(
  onSingleTap: (key: K) => void,
  onDoubleTap: (key: K) => void,
  delayMs = 260,
) {
  let pendingKey: K | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const clearPending = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    pendingKey = null;
  };

  return {
    tap(key: K) {
      if (pendingKey === key && timer !== null) {
        clearPending();
        onDoubleTap(key);
        return;
      }
      if (pendingKey !== null && timer !== null) {
        const previous = pendingKey;
        clearPending();
        onSingleTap(previous);
      }
      pendingKey = key;
      timer = setTimeout(() => {
        const active = pendingKey;
        clearPending();
        if (active !== null) onSingleTap(active);
      }, delayMs);
    },
    cancel() {
      clearPending();
    },
  };
}
